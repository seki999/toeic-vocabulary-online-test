// @vitest-environment node
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import type { QuestionIndex, QuestionSetIndex, QuestionType } from '../src/models'
import { parseQuestions } from '../src/services/markdownParser'

const questionsPath = resolve(process.cwd(), 'public/questions')
const index = JSON.parse(readFileSync(resolve(questionsPath, 'index.json'), 'utf8')) as QuestionIndex
const types: QuestionType[] = ['vocabulary', 'listening', 'reading']

function loadQuestions(set: QuestionSetIndex, type: QuestionType) {
  const relativePath = set[type]
  return parseQuestions(readFileSync(resolve(questionsPath, relativePath), 'utf8'), `questions/${relativePath}`, set.id)
}

function loadWordListTargets(set: QuestionSetIndex): string[] {
  return readFileSync(resolve(questionsPath, set.wordList), 'utf8')
    .split(/\r?\n/)
    .filter((line) => /^\|\s*\d+\s*\|/.test(line))
    .map((line) => line.split('|')[2].trim())
}

describe('question-set editorial invariants', () => {
  for (const set of index.sets) {
    describe(set.id, () => {
      it('uses the same target sequence across all three test types', () => {
        const expectedTargets = loadQuestions(set, 'vocabulary').map((question) => question.target)
        expect(loadQuestions(set, 'listening').map((question) => question.target)).toEqual(expectedTargets)
        expect(loadQuestions(set, 'reading').map((question) => question.target)).toEqual(expectedTargets)
      })

      it('includes every tested target in the word list', () => {
        const requiredCounts = loadQuestions(set, 'vocabulary').reduce<Record<string, number>>((counts, question) => {
          counts[question.target] = (counts[question.target] ?? 0) + 1
          return counts
        }, {})
        const availableCounts = loadWordListTargets(set).reduce<Record<string, number>>((counts, target) => {
          counts[target] = (counts[target] ?? 0) + 1
          return counts
        }, {})
        for (const [target, requiredCount] of Object.entries(requiredCounts)) {
          expect(availableCounts[target] ?? 0, `${set.id}:${target}`).toBeGreaterThanOrEqual(requiredCount)
        }
      })

      for (const type of types) {
        it(`${type} distributes correct answers across A-D`, () => {
          const questions = loadQuestions(set, type)
          const counts = questions.reduce<Record<string, number>>((result, question) => {
            result[question.answer] = (result[question.answer] ?? 0) + 1
            return result
          }, {})
          const minimum = Math.max(1, Math.floor(questions.length / 4) - 1)
          for (const id of ['A', 'B', 'C', 'D']) expect(counts[id] ?? 0, `${set.id}:${type}:${id}`).toBeGreaterThanOrEqual(minimum)
        })
      }

      it('keeps every reading passage within 20-70 words', () => {
        for (const question of loadQuestions(set, 'reading')) {
          if (question.type !== 'reading') throw new Error(`Unexpected type: ${question.type}`)
          const wordCount = question.passage.trim().split(/\s+/).length
          expect(wordCount, `${set.id}:${question.id}`).toBeGreaterThanOrEqual(20)
          expect(wordCount, `${set.id}:${question.id}`).toBeLessThanOrEqual(70)
        }
      })

      it('uses targets in source text without exposing them in listening questions', () => {
        for (const question of [...loadQuestions(set, 'listening'), ...loadQuestions(set, 'reading')]) {
          const source = question.type === 'listening' ? question.audioText : question.type === 'reading' ? question.passage : ''
          expect(source.toLowerCase(), `${set.id}:${question.id}`).toContain(question.target.toLowerCase())
          if (question.type === 'listening') {
            expect(question.question.toLowerCase(), `${set.id}:${question.id}`).not.toContain(question.target.toLowerCase())
          }
        }
      })

      it('uses distinct listening and reading sources for repeated targets', () => {
        const targetCounts = loadQuestions(set, 'vocabulary').reduce<Record<string, number>>((counts, question) => {
          counts[question.target] = (counts[question.target] ?? 0) + 1
          return counts
        }, {})
        const repeatedTargets = Object.entries(targetCounts).filter(([, count]) => count > 1)

        for (const type of ['listening', 'reading'] as const) {
          const sources = new Map<string, Set<string>>()
          for (const question of loadQuestions(set, type)) {
            const source = question.type === 'listening' ? question.audioText : question.type === 'reading' ? question.passage : ''
            const values = sources.get(question.target) ?? new Set<string>()
            values.add(source)
            sources.set(question.target, values)
          }
          for (const [target, expectedCount] of repeatedTargets) {
            expect(sources.get(target)?.size, `${set.id}:${type}:${target}`).toBe(expectedCount)
          }
        }
      })
    })
  }
})
