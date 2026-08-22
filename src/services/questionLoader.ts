import type { Question, QuestionIndex, QuestionSetIndex, TestType } from '@/models'
import { parseQuestions } from './markdownParser'
import { parseDialogues } from './dialogueParser'
import type { WordDialogue } from '@/models'

function assetUrl(path: string): string {
  return `${import.meta.env.BASE_URL}questions/${path}`
}

async function fetchText(path: string): Promise<string> {
  const response = await fetch(path, { cache: 'no-store' })
  if (!response.ok) throw new Error(`Unable to load ${path}: HTTP ${response.status}`)
  return response.text()
}

export async function loadQuestionIndex(): Promise<QuestionIndex> {
  const response = await fetch(assetUrl('index.json'), { cache: 'no-store' })
  if (!response.ok) throw new Error(`Unable to load question index: HTTP ${response.status}`)
  const data = await response.json() as Partial<QuestionIndex>
  if (data.schemaVersion !== 1 || !Array.isArray(data.sets)) throw new Error('Invalid question index: expected schemaVersion 1 and sets[]')
  return data as QuestionIndex
}

export async function loadWordList(set: QuestionSetIndex): Promise<string> {
  return fetchText(assetUrl(set.wordList))
}

export async function loadDialogues(set: QuestionSetIndex): Promise<WordDialogue[]> {
  const source = `questions/${set.dialogues}`
  return parseDialogues(await fetchText(assetUrl(set.dialogues)), source)
}

export async function loadQuestions(set: QuestionSetIndex, testType: TestType): Promise<Question[]> {
  const entries = testType === 'mixed'
    ? (['vocabulary', 'listening', 'reading'] as const)
    : [testType]
  const groups = await Promise.all(entries.map(async (type) => {
    const relativePath = set[type]
    const source = `questions/${relativePath}`
    const questions = parseQuestions(await fetchText(assetUrl(relativePath)), source, set.id)
    const mismatch = questions.find((question) => question.type !== type)
    if (mismatch) throw new Error(`${source}\nQuestion ${mismatch.sourceId}\nType mismatch: expected ${type}, received ${mismatch.type}`)
    return questions
  }))
  return groups.flat()
}
