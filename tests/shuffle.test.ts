import { describe, expect, it } from 'vitest'
import type { QuestionOption } from '../src/models'
import { shuffle } from '../src/utils/shuffle'

describe('shuffle', () => {
  it('returns a new array without losing stable option IDs', () => {
    const options: QuestionOption[] = [
      { id: 'A', text: 'correct' }, { id: 'B', text: 'two' }, { id: 'C', text: 'three' }, { id: 'D', text: 'four' },
    ]
    const result = shuffle(options, () => 0)
    expect(result).not.toBe(options)
    expect(result.map((option) => option.id).sort()).toEqual(['A', 'B', 'C', 'D'])
    expect(result.find((option) => option.id === 'A')?.text).toBe('correct')
  })
})
