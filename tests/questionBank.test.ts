// Node reads the shipped Markdown so every demo question is validated during CI.
// @vitest-environment node
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import { parseQuestions } from '../src/services/markdownParser'
import type { QuestionIndex, QuestionType } from '../src/models'

describe('shipped demo question bank', () => {
  for (const type of ['vocabulary', 'listening', 'reading'] as QuestionType[]) {
    it(`parses every ${type} question`, () => {
      const path = resolve(process.cwd(), `public/questions/demo/${type}.md`)
      const questions = parseQuestions(readFileSync(path, 'utf8'), `questions/demo/${type}.md`, 'demo')
      expect(questions).toHaveLength(6)
      expect(questions.every((question) => question.type === type)).toBe(true)
      expect(new Set(questions.map((question) => question.target))).toHaveLength(6)
    })
  }
})

describe('every indexed question set', () => {
  const indexPath = resolve(process.cwd(), 'public/questions/index.json')
  const index = JSON.parse(readFileSync(indexPath, 'utf8')) as QuestionIndex
  for (const set of index.sets) {
    for (const type of ['vocabulary', 'listening', 'reading'] as QuestionType[]) {
      it(`${set.id}/${type} matches its index entry`, () => {
        const relativePath = set[type]
        const path = resolve(process.cwd(), 'public/questions', relativePath)
        const questions = parseQuestions(readFileSync(path, 'utf8'), `questions/${relativePath}`, set.id)
        expect(questions).toHaveLength(set.wordCount)
        expect(questions.every((question) => question.type === type)).toBe(true)
        expect(new Set(questions.map((question) => question.id))).toHaveLength(set.wordCount)
      })
    }
  }
})
