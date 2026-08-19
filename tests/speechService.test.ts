import { describe, expect, it } from 'vitest'
import { sanitizeSpeechText } from '../src/services/speechService'

describe('sanitizeSpeechText', () => {
  it('removes Markdown, speaker labels, and IPA annotations without mutating meaning', () => {
    const source = '**Speaker 1:** Please _expedite_ the [`order`](https://example.com). [IPA: test]'
    expect(sanitizeSpeechText(source)).toBe('Please expedite the order.')
    expect(source).toContain('**')
  })
})
