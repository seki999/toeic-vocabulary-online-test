import { describe, expect, it } from 'vitest'
import type { TestResult, VocabularyQuestion } from '../src/models'
import { calculateWordStatistics, scoreResult } from '../src/services/statisticsService'

const question: VocabularyQuestion = {
  id: 'demo:vocabulary:1', sourceId: '1', setId: 'demo', type: 'vocabulary', target: 'waive',
  question: 'Question?', options: [{ id: 'A', text: 'Answer' }, { id: 'B', text: 'B' }, { id: 'C', text: 'C' }, { id: 'D', text: 'D' }], answer: 'A', explanation: 'Explanation',
}
const result: TestResult = {
  id: 'result', setId: 'demo', testType: 'vocabulary', mode: 'test', startedAt: '2026-01-01', completedAt: '2026-01-01',
  responses: [
    { question, selectedOptionId: 'A', correct: true, playedCount: 0, transcriptOpened: false },
    { question: { ...question, id: 'demo:vocabulary:2' }, selectedOptionId: 'B', correct: false, playedCount: 0, transcriptOpened: false },
    { question: { ...question, id: 'demo:vocabulary:3', target: 'adjourn' }, correct: false, playedCount: 0, transcriptOpened: false },
  ],
}

describe('statistics', () => {
  it('separates incorrect answers from skipped answers', () => {
    expect(scoreResult(result)).toMatchObject({ correct: 1, incorrect: 1, skipped: 1, total: 3, accuracy: 33 })
  })
  it('aggregates accuracy by word and type', () => {
    const stats = calculateWordStatistics([result])
    expect(stats.find((item) => item.target === 'waive')).toMatchObject({ correct: 1, total: 2, accuracy: 50 })
    expect(stats.find((item) => item.target === 'waive')?.byType.vocabulary).toEqual({ correct: 1, total: 2 })
  })
})
