// @vitest-environment node
import { execFileSync } from 'node:child_process'
import { mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { resolve } from 'node:path'
import { afterEach, describe, expect, it } from 'vitest'
import type { QuestionIndex } from '../src/models'

const generatorPath = resolve(process.cwd(), 'scripts/generate-question-index.mjs')
const temporaryRoots: string[] = []

function createQuestionFile(path: string, count: number) {
  const questions = Array.from({ length: count }, (_, index) => `## QUESTION Q${index + 1}\n`).join('\n')
  writeFileSync(path, questions, 'utf8')
}

function createDialogueFile(path: string) {
  writeFileSync(path, [
    'Speaker 1: [test]',
    'Speaker 1: target, target, target',
    'Speaker 2: 名词, 测试',
    'Speaker 2: 测试搭配一；测试搭配二',
    'Speaker 1: test one; test two',
    'Speaker 2: 问题？/ 回答。',
    'Speaker 1: What is the target?',
    'Speaker 1: This answer contains target.',
  ].join('\n'), 'utf8')
}

function createTemporaryQuestionsDirectory() {
  const root = mkdtempSync(resolve(tmpdir(), 'toeic-question-index-'))
  temporaryRoots.push(root)
  const questionsPath = resolve(root, 'questions')
  const setPath = resolve(questionsPath, 'set999')
  mkdirSync(setPath, { recursive: true })
  return { questionsPath, setPath }
}

afterEach(() => {
  for (const root of temporaryRoots.splice(0)) rmSync(root, { recursive: true, force: true })
})

describe('question index generator', () => {
  it('discovers a new folder from its five Markdown files', () => {
    const { questionsPath, setPath } = createTemporaryQuestionsDirectory()
    for (const file of ['vocabulary.md', 'listening.md', 'reading.md']) {
      createQuestionFile(resolve(setPath, file), 2)
    }
    writeFileSync(resolve(setPath, 'wordlist.md'), '| No. | Word | British IPA | American IPA | Part of speech | 汉语意思 | 惯用型・固定搭配 |\n', 'utf8')
    createDialogueFile(resolve(setPath, 'dialogues.md'))

    execFileSync(process.execPath, [generatorPath, '--questions-dir', questionsPath])

    const index = JSON.parse(readFileSync(resolve(questionsPath, 'index.json'), 'utf8')) as QuestionIndex
    expect(index.sets).toEqual([{
      id: 'set999',
      name: 'TOEIC Vocabulary Set 999',
      description: '2 questions with vocabulary, listening, and reading practice.',
      wordCount: 2,
      vocabulary: 'set999/vocabulary.md',
      listening: 'set999/listening.md',
      reading: 'set999/reading.md',
      wordList: 'set999/wordlist.md',
      dialogues: 'set999/dialogues.md',
    }])
  })

  it('rejects a folder that is missing a required Markdown file', () => {
    const { questionsPath, setPath } = createTemporaryQuestionsDirectory()
    createQuestionFile(resolve(setPath, 'vocabulary.md'), 1)
    createQuestionFile(resolve(setPath, 'listening.md'), 1)
    createQuestionFile(resolve(setPath, 'reading.md'), 1)

    expect(() => execFileSync(process.execPath, [generatorPath, '--questions-dir', questionsPath], { stdio: 'pipe' }))
      .toThrow(/set999 is incomplete\. Missing: wordlist\.md/)
  })

  it('removes a deleted question-set folder from the generated index', () => {
    const { questionsPath, setPath } = createTemporaryQuestionsDirectory()
    for (const file of ['vocabulary.md', 'listening.md', 'reading.md']) {
      createQuestionFile(resolve(setPath, file), 1)
    }
    writeFileSync(resolve(setPath, 'wordlist.md'), '# Word List\n', 'utf8')
    createDialogueFile(resolve(setPath, 'dialogues.md'))
    execFileSync(process.execPath, [generatorPath, '--questions-dir', questionsPath])

    rmSync(setPath, { recursive: true })
    execFileSync(process.execPath, [generatorPath, '--questions-dir', questionsPath])

    const index = JSON.parse(readFileSync(resolve(questionsPath, 'index.json'), 'utf8')) as QuestionIndex
    expect(index.sets).toEqual([])
  })
})
