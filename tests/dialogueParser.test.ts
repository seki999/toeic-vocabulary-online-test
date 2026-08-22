// @vitest-environment node
import { describe, expect, it } from 'vitest'
import { parseDialogues } from '../src/services/dialogueParser'

const valid = [
  'Speaker 1: [əˈkaʊnt]',
  'Speaker 1: account, account, account',
  'Speaker 2: 名词, 账户；账目',
  'Speaker 2: 开设账户；银行账户；记账',
  'Speaker 1: open an account; bank account; charge an account',
  'Speaker 2: 我该如何付款？/ 请记在我的账上。',
  'Speaker 1: How can I pay?',
  'Speaker 1: Charge it to my account.',
].join('\n')

describe('dialogueParser', () => {
  it('parses the strict eight-line bilingual module', () => {
    const [dialogue] = parseDialogues(valid, 'dialogues.md')
    expect(dialogue.target).toBe('account')
    expect(dialogue.ipa).toBe('[əˈkaʊnt]')
    expect(dialogue.lines.map((line) => line.language)).toEqual(['en-US', 'en-US', 'zh-CN', 'zh-CN', 'en-US', 'zh-CN', 'en-US', 'en-US'])
  })

  it('rejects an English answer longer than seven words', () => {
    const invalid = valid.replace('Charge it to my account.', 'Please charge this purchase to my business account today.')
    expect(() => parseDialogues(invalid, 'dialogues.md')).toThrow(/no more than seven words/)
  })
})
