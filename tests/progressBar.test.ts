import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import ProgressBar from '../src/components/ProgressBar.vue'

describe('ProgressBar', () => {
  it('shows and updates the current question and total', async () => {
    const wrapper = mount(ProgressBar, { props: { current: 1, total: 20 } })

    expect(wrapper.text()).toContain('Question1of20')
    expect(wrapper.text()).toContain('5% complete')
    expect(wrapper.get('[role="progressbar"]').attributes()).toMatchObject({
      'aria-label': 'Question 1 of 20',
      'aria-valuenow': '1',
      'aria-valuemax': '20',
    })

    await wrapper.setProps({ current: 20 })
    expect(wrapper.text()).toContain('Question20of20')
    expect(wrapper.text()).toContain('100% complete')
    expect(wrapper.get('[role="progressbar"]').attributes('aria-label')).toBe('Question 20 of 20')
  })
})
