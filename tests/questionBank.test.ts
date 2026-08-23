// Node reads every indexed Markdown file so the deployed question bank is validated during CI.
// @vitest-environment node
import { readFileSync, readdirSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import { parseQuestions } from '../src/services/markdownParser'
import { parseDialogues } from '../src/services/dialogueParser'
import type { QuestionIndex, QuestionType } from '../src/models'

describe('every indexed question set', () => {
  const questionsPath = resolve(process.cwd(), 'public/questions')
  const indexPath = resolve(questionsPath, 'index.json')
  const index = JSON.parse(readFileSync(indexPath, 'utf8')) as QuestionIndex
  const enhancedListeningTranslationSets = new Set(['set001', 'set002'])
  const enhancedReadingTranslationSets = new Set(['set001', 'set002'])
  it('contains every Markdown question-set directory', () => {
    const directoryIds = readdirSync(questionsPath, { withFileTypes: true })
      .filter((entry) => entry.isDirectory())
      .map((entry) => entry.name)
      .filter((id) => readdirSync(resolve(questionsPath, id)).some((file) => file.endsWith('.md')))
    expect(index.sets.map((set) => set.id).sort()).toEqual(directoryIds.sort())
  })
  for (const set of index.sets) {
    it(`${set.id}/wordlist contains the required learning columns`, () => {
      const path = resolve(questionsPath, set.wordList)
      const markdown = readFileSync(path, 'utf8')
      expect(markdown).toContain('| No. | Word | British IPA | American IPA | Part of speech | 汉语意思 | 惯用型・固定搭配 |')
      const rows = markdown.split(/\r?\n/).filter((line) => /^\|\s*\d+\s*\|/.test(line))
      expect(rows.length).toBeGreaterThan(0)
      expect(rows.every((row) => (row.match(/\|/g) ?? []).length === 8)).toBe(true)
      expect(rows.every((row) => /\/[^/]+\/\s*\|\s*\/[^/]+\//.test(row))).toBe(true)
      expect(rows.every((row) => /[\u3400-\u9fff]/.test(row))).toBe(true)
      const targets = rows.map((row) => row.split('|')[2].trim())
      const dialoguePath = resolve(questionsPath, set.dialogues)
      const dialogues = parseDialogues(readFileSync(dialoguePath, 'utf8'), `questions/${set.dialogues}`)
      expect(dialogues.map((dialogue) => dialogue.target)).toEqual(targets)
      expect(dialogues.every((dialogue) => dialogue.lines.filter((line) => line.speaker === 1).every((line) => !/[\u3400-\u9fff]/.test(line.text)))).toBe(true)
      expect(dialogues.every((dialogue) => dialogue.lines.filter((line) => line.speaker === 2).every((line) => /[\u3400-\u9fff]/.test(line.text)))).toBe(true)
    })
    for (const type of ['vocabulary', 'listening', 'reading'] as QuestionType[]) {
      it(`${set.id}/${type} matches its index entry`, () => {
        const relativePath = set[type]
        const path = resolve(process.cwd(), 'public/questions', relativePath)
        const questions = parseQuestions(readFileSync(path, 'utf8'), `questions/${relativePath}`, set.id)
        expect(questions).toHaveLength(set.wordCount)
        expect(questions.every((question) => question.type === type)).toBe(true)
        expect(new Set(questions.map((question) => question.id))).toHaveLength(set.wordCount)
        expect(questions.every((question) => /[\u3400-\u9fff]/.test(question.explanation))).toBe(true)
        expect(questions.every((question) => /[\u3400-\u9fff]/.test(question.chinese ?? ''))).toBe(true)
        const prefix = type === 'vocabulary' ? '英语句子意思：' : type === 'listening' ? '听力原文翻译：' : '阅读短文翻译：'
        expect(questions.every((question) => question.chinese?.startsWith(prefix))).toBe(true)
        if (type === 'listening' && enhancedListeningTranslationSets.has(set.id)) {
          for (const question of questions) {
            expect(question.chinese, `${set.id}:${question.sourceId}:question translation`).toMatch(/\n听力问句翻译：[^\n]*[\u3400-\u9fff]/)
            expect(question.chinese, `${set.id}:${question.sourceId}:answer translation`).toMatch(new RegExp(`\\n正确答案翻译：${question.answer}\\. [^\\n]*[\\u3400-\\u9fff]`))
          }
        }
        if (type === 'reading' && enhancedReadingTranslationSets.has(set.id)) {
          for (const question of questions) {
            expect(question.chinese, `${set.id}:${question.sourceId}:question translation`).toMatch(/\n阅读问句翻译：[^\n]*[\u3400-\u9fff]/)
            expect(question.chinese, `${set.id}:${question.sourceId}:option translations`).toMatch(/\n选项翻译：\nA\. [^\n]+\nB\. [^\n]+\nC\. [^\n]+\nD\. [^\n]+$/)
          }
        }
      })
    }
  }
})
