import MarkdownIt from 'markdown-it'
import { parse as parseYaml } from 'yaml'
import type { Question, QuestionOption, QuestionType } from '@/models'

const markdown = new MarkdownIt({ html: false, linkify: false, typographer: true })
const QUESTION_HEADING = /^##\s+QUESTION\s+([A-Za-z0-9_-]+)\s*$/gim
const SECTION_HEADING = /^###\s+(Question|Options|Answer|Explanation|Chinese|Audio|Passage)\s*$/gim

export class QuestionParseError extends Error {
  constructor(source: string, questionId: string | undefined, message: string) {
    super(`${source}\n${questionId ? `Question ${questionId}\n` : ''}${message}`)
    this.name = 'QuestionParseError'
  }
}

interface Metadata {
  type?: unknown
  target?: unknown
  category?: unknown
  format?: unknown
}

function plainText(content: string): string {
  const tokens = markdown.parse(content.trim(), {})
  return tokens
    .filter((token) => token.type === 'inline')
    .map((token) => token.content)
    .join('\n')
    .trim()
}

function parseSections(body: string): Map<string, string> {
  const matches = [...body.matchAll(SECTION_HEADING)]
  const sections = new Map<string, string>()
  matches.forEach((match, index) => {
    const start = (match.index ?? 0) + match[0].length
    const end = matches[index + 1]?.index ?? body.length
    sections.set(match[1]!.toLowerCase(), body.slice(start, end).replace(/^\s+|\s+$/g, ''))
  })
  return sections
}

function parseOptions(value: string, source: string, id: string): QuestionOption[] {
  const options = value
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const match = line.match(/^([A-D])\.\s+(.+)$/)
      if (!match) throw new QuestionParseError(source, id, `Invalid option: ${line}\nExpected: A. option text`)
      return { id: match[1]!, text: match[2]!.trim() }
    })
  if (options.length !== 4 || new Set(options.map((option) => option.id)).size !== 4) {
    throw new QuestionParseError(source, id, `Expected exactly four unique options A | B | C | D; received ${options.length}`)
  }
  return options
}

function requireSection(sections: Map<string, string>, name: string, source: string, id: string): string {
  const value = sections.get(name)
  if (!value?.trim()) throw new QuestionParseError(source, id, `Missing required section: ### ${name[0]!.toUpperCase()}${name.slice(1)}`)
  return value.trim()
}

function parseMetadata(body: string, source: string, id: string): Metadata {
  const fence = body.match(/^\s*```ya?ml\s*\r?\n([\s\S]*?)\r?\n```/i)
  if (!fence) throw new QuestionParseError(source, id, 'Missing YAML metadata block immediately below question heading')
  try {
    const parsed = parseYaml(fence[1]!)
    if (!parsed || typeof parsed !== 'object') throw new Error('metadata must be an object')
    return parsed as Metadata
  } catch (error) {
    const message = error instanceof Error ? error.message : 'unknown YAML error'
    throw new QuestionParseError(source, id, `Invalid YAML metadata: ${message}`)
  }
}

export function parseQuestions(content: string, source: string, setId: string): Question[] {
  const headings = [...content.matchAll(QUESTION_HEADING)]
  if (!headings.length) throw new QuestionParseError(source, undefined, 'No "## QUESTION <id>" blocks found')
  const seen = new Set<string>()

  return headings.map((heading, index) => {
    const sourceId = heading[1]!
    if (seen.has(sourceId)) throw new QuestionParseError(source, sourceId, `Duplicate question ID: ${sourceId}`)
    seen.add(sourceId)
    const start = (heading.index ?? 0) + heading[0].length
    const end = headings[index + 1]?.index ?? content.length
    const body = content.slice(start, end).replace(/\n---\s*$/m, '')
    const metadata = parseMetadata(body, source, sourceId)
    const type = metadata.type
    if (!['vocabulary', 'listening', 'reading'].includes(String(type))) {
      throw new QuestionParseError(source, sourceId, `Invalid type: ${String(type)}\nExpected: vocabulary | listening | reading`)
    }
    if (typeof metadata.target !== 'string' || !metadata.target.trim()) {
      throw new QuestionParseError(source, sourceId, 'Missing required metadata: target')
    }
    const sections = parseSections(body)
    const options = parseOptions(requireSection(sections, 'options', source, sourceId), source, sourceId)
    const answer = plainText(requireSection(sections, 'answer', source, sourceId)).toUpperCase()
    if (!options.some((option) => option.id === answer)) {
      throw new QuestionParseError(source, sourceId, `Invalid answer: ${answer}\nExpected: A | B | C | D`)
    }

    const common = {
      id: `${setId}:${type}:${sourceId}`,
      sourceId,
      setId,
      type: type as QuestionType,
      target: metadata.target.trim(),
      category: typeof metadata.category === 'string' ? metadata.category : undefined,
      question: plainText(requireSection(sections, 'question', source, sourceId)),
      options,
      answer,
      explanation: plainText(requireSection(sections, 'explanation', source, sourceId)),
      chinese: sections.has('chinese') ? plainText(sections.get('chinese')!) : undefined,
    }

    if (type === 'listening') {
      const format = metadata.format === 'dialogue' ? 'dialogue' : 'sentence'
      return { ...common, type, format, audioText: plainText(requireSection(sections, 'audio', source, sourceId)) }
    }
    if (type === 'reading') {
      return { ...common, type, passage: plainText(requireSection(sections, 'passage', source, sourceId)) }
    }
    return { ...common, type }
  }) as Question[]
}
