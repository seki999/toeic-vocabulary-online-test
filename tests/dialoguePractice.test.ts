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

afterEach(() => vi.restoreAllMocks())

describe('DialoguePractice', () => {
  it('highlights each spoken line and switches speech language', async () => {
    const endings: Array<(() => void) | undefined> = []
    const speak = vi.spyOn(speechService, 'speakLanguage').mockImplementation((_text, _language, _settings, onStart, onEnd) => {
      onStart?.()
      endings.push(onEnd)
    })
    vi.spyOn(speechService, 'stop').mockImplementation(() => undefined)
    const wrapper = mount(DialoguePractice, { props: { dialogues: [dialogue] } })

    await wrapper.get('button').trigger('click')
    await nextTick()
    expect(speak.mock.calls[0][0]).toBe('account, account, account')
    expect(speak.mock.calls[0][1]).toBe('en-US')
    expect(wrapper.get('.dialogue-line.active span').text()).toBe('account, account, account')

    endings[0]?.()
    await nextTick()
    expect(speak.mock.calls[1][1]).toBe('zh-CN')
    expect(wrapper.get('.dialogue-line.active span').text()).toBe('名词, 账户')
  })
})
