// @vitest-environment node
import { existsSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import type { QuestionType } from '../src/models'
import { parseQuestions } from '../src/services/markdownParser'

const expectedTargets = ['asylum','asylum','orphanage','pennant','pennant','stipulate','coddle','charisma','avocation','premise','premise','mitigate','dismal','dismal','countenance','countenance','cringe','incumbent','incumbent','incumbent','inception','curb','curb','illicit','potent','shred','shred','ascertain','impede','waive','adjourn','cultivate','cultivate','contingent','contingent','unprecedented','peripheral','peripheral','penal','hilarious','miscellaneous','adamantly','fabulous','exaggerate','preliminary','preliminary','tactics','spinoff','spinoff']
const setPath = resolve(process.cwd(), 'public/questions/set001')

function load(type: QuestionType) {
  const path = resolve(setPath, `${type}.md`)
  return parseQuestions(readFileSync(path, 'utf8'), `questions/set001/${type}.md`, 'set001')
}

(existsSync(setPath) ? describe : describe.skip)('Set 001 editorial invariants', () => {
  for (const type of ['vocabulary', 'listening', 'reading'] as QuestionType[]) {
    it(`${type} preserves all 49 source entries in order`, () => {
      expect(load(type).map((question) => question.target)).toEqual(expectedTargets)
    })

    it(`${type} distributes correct answers across A-D`, () => {
      const counts = load(type).reduce<Record<string, number>>((result, question) => {
        result[question.answer] = (result[question.answer] ?? 0) + 1
        return result
      }, {})
      for (const id of ['A', 'B', 'C', 'D']) expect(counts[id]).toBeGreaterThanOrEqual(8)
    })
  }

  it('keeps every reading passage within 20-70 words', () => {
    for (const question of load('reading')) {
      if (question.type !== 'reading') throw new Error(`Unexpected type: ${question.type}`)
      const wordCount = question.passage.trim().split(/\s+/).length
      expect(wordCount, question.id).toBeGreaterThanOrEqual(20)
      expect(wordCount, question.id).toBeLessThanOrEqual(70)
    }
  })

  it('does not expose listening targets in the visible question', () => {
    for (const question of load('listening')) {
      expect(question.question.toLowerCase(), question.id).not.toContain(question.target.toLowerCase())
    }
  })

  it('places every target in its listening and reading source text', () => {
    for (const question of [...load('listening'), ...load('reading')]) {
      const source = question.type === 'listening' ? question.audioText : question.type === 'reading' ? question.passage : ''
      expect(source.toLowerCase(), question.id).toContain(question.target.toLowerCase())
    }
  })

  it('uses distinct source text for repeated targets', () => {
    for (const type of ['listening', 'reading'] as const) {
      const sources = new Map<string, Set<string>>()
      for (const question of load(type)) {
        const source = question.type === 'listening' ? question.audioText : question.type === 'reading' ? question.passage : ''
        const values = sources.get(question.target) ?? new Set<string>()
        values.add(source)
        sources.set(question.target, values)
      }
      for (const [target, expectedCount] of Object.entries({ asylum: 2, pennant: 2, premise: 2, dismal: 2, countenance: 2, incumbent: 3, curb: 2, shred: 2, cultivate: 2, contingent: 2, peripheral: 2, preliminary: 2, spinoff: 2 })) {
        expect(sources.get(target)?.size, `${type}:${target}`).toBe(expectedCount)
      }
    }
  })
})
