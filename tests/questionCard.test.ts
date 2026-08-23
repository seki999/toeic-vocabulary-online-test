import { shallowMount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import QuestionCard from '../src/components/QuestionCard.vue'
import type { ListeningQuestion, ReadingQuestion } from '../src/models'

const question: ListeningQuestion = {
  id: 'set001:listening:L001', sourceId: 'L001', setId: 'set001', type: 'listening', target: 'waive', format: 'dialogue',
  audioText: 'Speaker 1: Is there a fee?\nSpeaker 2: No, the manager will waive it.',
  question: 'What will the manager do?',
  options: [{ id: 'A', text: 'Remove the fee' }, { id: 'B', text: 'Add a fee' }, { id: 'C', text: 'Delay payment' }, { id: 'D', text: 'Close the account' }],
  answer: 'A', explanation: '经理取消了付款要求；waive 在这里表示“免除”。',
  chinese: '听力原文翻译：说话人1：需要付费吗？\n说话人2：不需要，经理会免除这项费用。\n听力问句翻译：经理会怎么做？\n正确答案翻译：A. 免除这项费用',
}

const readingQuestion: ReadingQuestion = {
  id: 'set001:reading:R001', sourceId: 'R001', setId: 'set001', type: 'reading', target: 'waive', category: 'notice',
  passage: 'The bank will waive the annual fee for qualifying customers.',
  question: 'What will the bank do?',
  options: [{ id: 'A', text: 'Remove the fee' }, { id: 'B', text: 'Increase the fee' }, { id: 'C', text: 'Delay the review' }, { id: 'D', text: 'Close every account' }],
  answer: 'A', explanation: 'waive the fee 表示免除费用。',
  chinese: '阅读短文翻译：银行将为符合条件的客户免除年费。\n阅读问句翻译：银行会怎么做？\n选项翻译：\nA. 免除费用\nB. 提高费用\nC. 推迟审核\nD. 关闭所有账户',
}

describe('QuestionCard Chinese learning content', () => {
  it('shows the Chinese transcript when the listener reveals the source', async () => {
    const wrapper = shallowMount(QuestionCard, { props: { question, reveal: false, locked: false } })
    await wrapper.get('button.text-button').trigger('click')
    expect(wrapper.text()).toContain('Speaker 1: Is there a fee?')
    expect(wrapper.text()).toContain('中文翻译')
    expect(wrapper.text()).toContain('说话人1：需要付费吗？')
    expect(wrapper.text()).not.toContain('正确答案翻译')
  })

  it('labels the Chinese explanation and full translation after answering', () => {
    const wrapper = shallowMount(QuestionCard, { props: { question, selected: 'A', reveal: true, locked: true } })
    expect(wrapper.text()).toContain('中文讲解')
    expect(wrapper.text()).toContain('经理取消了付款要求')
    expect(wrapper.text()).toContain('听力内容翻译')
    expect(wrapper.text()).toContain('说话人2：不需要')
    expect(wrapper.text()).toContain('听力问句翻译：经理会怎么做？')
    expect(wrapper.text()).toContain('正确答案翻译：A. 免除这项费用')
  })

  it('shows the reading question and all option translations only after answering', () => {
    const hidden = shallowMount(QuestionCard, { props: { question: readingQuestion, reveal: false, locked: false } })
    expect(hidden.text()).not.toContain('阅读问句翻译')
    expect(hidden.text()).not.toContain('选项翻译')

    const revealed = shallowMount(QuestionCard, { props: { question: readingQuestion, selected: 'A', reveal: true, locked: true } })
    expect(revealed.text()).toContain('阅读内容翻译')
    expect(revealed.text()).toContain('阅读问句翻译：银行会怎么做？')
    expect(revealed.text()).toContain('A. 免除费用')
    expect(revealed.text()).toContain('D. 关闭所有账户')
  })
})
