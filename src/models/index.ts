export type QuestionType = 'vocabulary' | 'listening' | 'reading'
export type TestType = QuestionType | 'mixed'
export type TestMode = 'practice' | 'test'

export interface QuestionOption {
  id: string
  text: string
}

export interface BaseQuestion {
  id: string
  sourceId: string
  setId: string
  type: QuestionType
  target: string
  category?: string
  question: string
  options: QuestionOption[]
  answer: string
  explanation: string
  chinese?: string
}

export interface VocabularyQuestion extends BaseQuestion {
  type: 'vocabulary'
}

export interface ListeningQuestion extends BaseQuestion {
  type: 'listening'
  audioText: string
  format: 'sentence' | 'dialogue'
}

export interface ReadingQuestion extends BaseQuestion {
  type: 'reading'
  passage: string
}

export type Question = VocabularyQuestion | ListeningQuestion | ReadingQuestion

export interface QuestionSetIndex {
  id: string
  name: string
  description?: string
  wordCount: number
  vocabulary: string
  listening: string
  reading: string
  wordList: string
  dialogues: string
}

export interface DialogueLine {
  speaker: 1 | 2
  text: string
  language: 'en-US' | 'zh-CN'
}

export interface WordDialogue {
  id: string
  target: string
  ipa: string
  partOfSpeech: string
  meaning: string
  lines: DialogueLine[]
}

export interface QuestionIndex {
  schemaVersion: 1
  sets: QuestionSetIndex[]
}

export interface TestConfig {
  setId: string
  testType: TestType
  questionCount: number | 'all'
  questionOrder: 'sequential' | 'random'
  optionOrder: 'original' | 'random'
  mode: TestMode
}

export interface QuestionResponse {
  question: Question
  selectedOptionId?: string
  correct: boolean
  playedCount: number
  transcriptOpened: boolean
}

export interface TestResult {
  id: string
  setId: string
  testType: TestType
  mode: TestMode
  startedAt: string
  completedAt: string
  responses: QuestionResponse[]
}

export interface SpeechSettings {
  voiceURI?: string
  rate: number
  volume: number
}

export interface PersistedState {
  version: 1
  history: TestResult[]
  speech: SpeechSettings
  lastConfig?: TestConfig
}

export interface WordStatistic {
  target: string
  correct: number
  total: number
  accuracy: number
  byType: Partial<Record<QuestionType, { correct: number; total: number }>>
}
