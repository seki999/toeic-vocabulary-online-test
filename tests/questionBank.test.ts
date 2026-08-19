// Node reads the shipped Markdown so every demo question is validated during CI.
// @vitest-environment node
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import { parseQuestions } from '../src/services/markdownParser'
import type { QuestionType } from '../src/models'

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
