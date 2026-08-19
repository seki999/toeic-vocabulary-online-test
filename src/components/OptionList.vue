<script setup lang="ts">
import type { QuestionOption } from '@/models'

const props = defineProps<{
  options: QuestionOption[]
  selected?: string
  answer?: string
  reveal?: boolean
  disabled?: boolean
}>()
const emit = defineEmits<{ select: [id: string] }>()

function classes(id: string) {
  return {
    selected: props.selected === id,
    correct: props.reveal && props.answer === id,
    incorrect: props.reveal && props.selected === id && props.answer !== id,
  }
}
</script>

<template>
  <div class="option-list" role="radiogroup" aria-label="Answer options">
    <button
      v-for="(option, index) in options"
      :key="option.id"
      type="button"
      class="option-button"
      :class="classes(option.id)"
      :aria-checked="selected === option.id"
      :disabled="disabled"
      role="radio"
      @click="emit('select', option.id)"
    >
      <span class="option-id">{{ String.fromCharCode(65 + index) }}</span>
      <span>{{ option.text }}</span>
      <span v-if="reveal && answer === option.id" class="option-status" aria-label="Correct answer">✓</span>
      <span v-else-if="reveal && selected === option.id" class="option-status" aria-label="Incorrect answer">×</span>
    </button>
  </div>
</template>
