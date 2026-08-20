import { describe, expect, it } from 'vitest'
import { parseQuestions, QuestionParseError } from '../src/services/markdownParser'

const valid = `# Test
## QUESTION 1
\`\`\`yaml
type: vocabulary
target: waive
category: collocation
\`\`\`
### Question
The bank will _____ the fee.
### Options
A. waive
B. charge
C. retain
D. raise
### Answer
A
### Explanation
免除费用是标准搭配。
### Chinese
英语句子意思：银行将免除这笔费用。
---`

describe('parseQuestions', () => {
  it('parses a valid structured Markdown question', () => {
    const [question] = parseQuestions(valid, 'set001/vocabulary.md', 'set001')
    expect(question).toMatchObject({ id: 'set001:vocabulary:1', target: 'waive', answer: 'A' })
    expect(question?.options).toHaveLength(4)
  })

  it('reports source and question for an invalid answer', () => {
    expect(() => parseQuestions(valid.replace('### Answer\nA', '### Answer\nE'), 'set003/listening.md', 'set003'))
      .toThrowError(/set003\/listening\.md\nQuestion 1\nInvalid answer: E/)
  })

  it('rejects duplicate question IDs', () => {
    expect(() => parseQuestions(`${valid}\n${valid.slice(valid.indexOf('## QUESTION'))}`, 'duplicate.md', 'demo'))
      .toThrowError(QuestionParseError)
    expect(() => parseQuestions(`${valid}\n${valid.slice(valid.indexOf('## QUESTION'))}`, 'duplicate.md', 'demo'))
      .toThrowError(/Duplicate question ID: 1/)
  })

  it('requires exactly four well-formed options', () => {
    const invalid = valid.replace('D. raise\n', '')
    expect(() => parseQuestions(invalid, 'options.md', 'demo')).toThrowError(/exactly four unique options/)
  })

  it('requires a Chinese translation', () => {
    const invalid = valid.replace(/### Chinese[\s\S]*?(?=\n---)/, '')
    expect(() => parseQuestions(invalid, 'missing-chinese.md', 'set001')).toThrowError(/Missing required section: ### Chinese/)
  })
})
