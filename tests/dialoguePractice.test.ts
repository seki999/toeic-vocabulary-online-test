import { mount } from '@vue/test-utils'
import { nextTick } from 'vue'
import { afterEach, describe, expect, it, vi } from 'vitest'
import DialoguePractice from '../src/components/DialoguePractice.vue'
import { speechService } from '../src/services/speechService'
import type { WordDialogue } from '../src/models'

const dialogue: WordDialogue = {
  id: 'D001',
  target: 'account',
  ipa: '[əˈkaʊnt]',
  partOfSpeech: '名词',
  meaning: '账户',
  lines: [
    { speaker: 1, language: 'en-US', text: '[əˈkaʊnt]' },
    { speaker: 1, language: 'en-US', text: 'account, account, account' },
    { speaker: 2, language: 'zh-CN', text: '名词, 账户' },
    { speaker: 2, language: 'zh-CN', text: '开设账户；银行账户' },
    { speaker: 1, language: 'en-US', text: 'open an account; bank account' },
    { speaker: 2, language: 'zh-CN', text: '我该如何付款？/ 请记在我的账上。' },
    { speaker: 1, language: 'en-US', text: 'How can I pay?' },
    { speaker: 1, language: 'en-US', text: 'Charge it to my account.' },
  ],
}
const secondDialogue: WordDialogue = {
  ...dialogue,
  id: 'D002',
  target: 'balance',
  meaning: '余额',
  lines: dialogue.lines.map((line) => ({ ...line, text: line.text.replaceAll('account', 'balance') })),
}

afterEach(() => vi.restoreAllMocks())

describe('DialoguePractice', () => {
  it('plays every dialogue from one button while highlighting and switching languages', async () => {
    const endings: Array<(() => void) | undefined> = []
    const speak = vi.spyOn(speechService, 'speakLanguage').mockImplementation((_text, _language, _settings, onStart, onEnd) => {
      onStart?.()
      endings.push(onEnd)
    })
    vi.spyOn(speechService, 'stop').mockImplementation(() => undefined)
    const wrapper = mount(DialoguePractice, { props: { dialogues: [dialogue, secondDialogue] } })

    await wrapper.get('[aria-label="Speaker 1 speed"]').setValue('1.3')
    await wrapper.get('[aria-label="Speaker 2 speed"]').setValue('0.8')
    await wrapper.get('button').trigger('click')
    await nextTick()
    expect(wrapper.findAll('button')).toHaveLength(2)
    expect(speak.mock.calls[0][0]).toBe('account, account, account')
    expect(speak.mock.calls[0][1]).toBe('en-US')
    expect(speak.mock.calls[0][2].rate).toBe(1.3)
    expect(wrapper.get('.dialogue-line.active span').text()).toBe('account, account, account')

    endings[0]?.()
    await nextTick()
    expect(speak.mock.calls[1][1]).toBe('zh-CN')
    expect(speak.mock.calls[1][2].rate).toBe(0.8)
    expect(wrapper.get('.dialogue-line.active span').text()).toBe('名词, 账户')

    for (let index = 1; index < 7; index += 1) {
      endings[index]?.()
      await nextTick()
    }
    expect(speak.mock.calls[7][0]).toBe('balance, balance, balance')
    expect(wrapper.get('.dialogue-line.active span').text()).toBe('balance, balance, balance')
  })
})
