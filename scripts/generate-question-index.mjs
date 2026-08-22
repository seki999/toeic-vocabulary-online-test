import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'

const questionFiles = ['vocabulary.md', 'listening.md', 'reading.md']
const requiredFiles = [...questionFiles, 'wordlist.md', 'dialogues.md']
const questionsDir = resolve(readArgument('--questions-dir') ?? 'public/questions')
const indexPath = resolve(questionsDir, 'index.json')

function readArgument(name) {
  const position = process.argv.indexOf(name)
  if (position === -1) return undefined
  const value = process.argv[position + 1]
  if (!value || value.startsWith('--')) throw new Error(`${name} requires a directory path`)
  return value
}

function readExistingSets() {
  if (!existsSync(indexPath)) return new Map()
  const index = JSON.parse(readFileSync(indexPath, 'utf8'))
  return new Map(Array.isArray(index.sets) ? index.sets.map((set) => [set.id, set]) : [])
}

function countQuestions(path) {
  return [...readFileSync(path, 'utf8').matchAll(/^## QUESTION\s+\S+/gim)].length
}

function defaultName(id) {
  const match = /^set(\d+)$/i.exec(id)
  return match ? `TOEIC Vocabulary Set ${match[1]}` : id
}

function generateIndex() {
  if (!existsSync(questionsDir)) throw new Error(`Question directory does not exist: ${questionsDir}`)

  const existingSets = readExistingSets()
  const directories = readdirSync(questionsDir, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
    .filter((id) => readdirSync(resolve(questionsDir, id)).some((file) => file.toLowerCase().endsWith('.md')))

  const collator = new Intl.Collator('en', { numeric: true, sensitivity: 'base' })
  directories.sort((left, right) => collator.compare(right, left))

  const sets = directories.map((id) => {
    if (!/^[a-z0-9_-]+$/i.test(id)) throw new Error(`Question-set directory has an invalid name: ${id}`)

    const missingFiles = requiredFiles.filter((file) => !existsSync(resolve(questionsDir, id, file)))
    if (missingFiles.length > 0) {
      throw new Error(`${id} is incomplete. Missing: ${missingFiles.join(', ')}`)
    }

    const counts = Object.fromEntries(questionFiles.map((file) => [file, countQuestions(resolve(questionsDir, id, file))]))
    const distinctCounts = new Set(Object.values(counts))
    if (distinctCounts.has(0) || distinctCounts.size !== 1) {
      throw new Error(`${id} must contain the same non-zero number of questions in all three test files. Found: ${questionFiles.map((file) => `${file}=${counts[file]}`).join(', ')}`)
    }

    const wordCount = counts['vocabulary.md']
    const existing = existingSets.get(id)
    return {
      id,
      name: existing?.name ?? defaultName(id),
      description: existing?.description ?? `${wordCount} questions with vocabulary, listening, and reading practice.`,
      wordCount,
      vocabulary: `${id}/vocabulary.md`,
      listening: `${id}/listening.md`,
      reading: `${id}/reading.md`,
      wordList: `${id}/wordlist.md`,
      dialogues: `${id}/dialogues.md`,
    }
  })

  const output = `${JSON.stringify({ schemaVersion: 1, sets }, null, 2)}\n`
  const previous = existsSync(indexPath) ? readFileSync(indexPath, 'utf8') : ''
  if (previous === output) {
    console.log(`Question index is up to date (${sets.length} sets).`)
    return
  }

  writeFileSync(indexPath, output, 'utf8')
  console.log(`Generated question index with ${sets.length} sets: ${indexPath}`)
}

try {
  generateIndex()
} catch (error) {
  console.error(error instanceof Error ? error.message : error)
  process.exitCode = 1
}
