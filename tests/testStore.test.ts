import { beforeEach, describe, expect, it } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import type { TestConfig, VocabularyQuestion } from '../src/models'
import { useTestStore } from '../src/stores/testStore'

const question: VocabularyQuestion = {
  id: 'demo:vocabulary:V001', sourceId: 'V001', setId: 'demo', type: 'vocabulary', target: 'waive',
  question: 'The bank will waive the fee.', options: [
    { id: 'A', text: 'waive' }, { id: 'B', text: 'retain' }, { id: 'C', text: 'raise' }, { id: 'D', text: 'invoice' },
  ], answer: 'A', explanation: 'Waive is correct.',
}
const config: TestConfig = { setId: 'demo', testType: 'vocabulary', questionCount: 'all', questionOrder: 'sequential', optionOrder: 'random', mode: 'practice' }

describe('testStore answer mapping', () => {
  beforeEach(() => { localStorage.clear(); setActivePinia(createPinia()) })
  it('grades by stable option ID after options are shuffled', () => {
    const store = useTestStore()
    store.startWithQuestions([question], config)
    expect(store.currentQuestion?.options.map((option) => option.id).sort()).toEqual(['A', 'B', 'C', 'D'])
    store.answer('A')
    expect(store.currentResponse).toMatchObject({ selectedOptionId: 'A', correct: true })
  })
})
