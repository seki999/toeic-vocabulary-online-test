import type { QuestionType, TestResult, WordStatistic } from '@/models'

export function scoreResult(result: TestResult) {
  const correct = result.responses.filter((response) => response.correct).length
  const skipped = result.responses.filter((response) => !response.selectedOptionId).length
  const total = result.responses.length
  const byType = (['vocabulary', 'listening', 'reading'] as QuestionType[]).map((type) => {
    const responses = result.responses.filter((response) => response.question.type === type)
    return { type, correct: responses.filter((response) => response.correct).length, total: responses.length }
  })
  return { correct, incorrect: total - correct - skipped, skipped, total, accuracy: total ? Math.round((correct / total) * 100) : 0, byType }
}

export function calculateWordStatistics(results: TestResult[]): WordStatistic[] {
  const statistics = new Map<string, WordStatistic>()
  for (const result of results) {
    for (const response of result.responses) {
      const key = response.question.target.toLowerCase()
      const current = statistics.get(key) ?? { target: response.question.target, correct: 0, total: 0, accuracy: 0, byType: {} }
      current.total += 1
      current.correct += response.correct ? 1 : 0
      const type = response.question.type
      const typed = current.byType[type] ?? { correct: 0, total: 0 }
      typed.total += 1
      typed.correct += response.correct ? 1 : 0
      current.byType[type] = typed
      current.accuracy = Math.round((current.correct / current.total) * 100)
      statistics.set(key, current)
    }
  }
  return [...statistics.values()].sort((a, b) => a.accuracy - b.accuracy || b.total - a.total || a.target.localeCompare(b.target))
}
