<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import type { Question } from '@/models'
import AudioPlayer from './AudioPlayer.vue'
import OptionList from './OptionList.vue'

const props = defineProps<{
  question: Question
  selected?: string
  reveal: boolean
  locked: boolean
}>()
const emit = defineEmits<{ select: [id: string]; played: []; transcript: [] }>()
const transcriptVisible = ref(false)
const passageVisible = ref(true)

watch(() => props.question.id, () => {
  transcriptVisible.value = false
  passageVisible.value = true
})

const selectedText = computed(() => props.question.options.find((option) => option.id === props.selected)?.text)
const answerText = computed(() => props.question.options.find((option) => option.id === props.question.answer)?.text)

function showTranscript(): void {
  transcriptVisible.value = true
  emit('transcript')
}
</script>

<template>
  <article class="question-card">
    <div class="question-meta">
      <span class="type-badge">{{ question.type }}</span>
      <span>{{ question.category ?? (question.type === 'listening' ? question.format : 'context') }}</span>
    </div>

    <template v-if="question.type === 'listening'">
      <div class="media-panel">
        <p class="eyebrow">Listen to the English, then answer.</p>
        <AudioPlayer :text="question.audioText" @played="emit('played')" />
        <button v-if="!transcriptVisible" type="button" class="text-button" @click="showTranscript">Show Transcript</button>
        <div v-else class="source-text"><span>Transcript</span><p>{{ question.audioText }}</p></div>
      </div>
    </template>

    <template v-if="question.type === 'reading'">
      <div class="media-panel">
        <div class="panel-heading">
          <p class="eyebrow">Short business passage</p>
          <button type="button" class="text-button" @click="passageVisible = !passageVisible">{{ passageVisible ? 'Hide Passage' : 'Show Passage' }}</button>
        </div>
        <div v-if="passageVisible" class="source-text passage"><p>{{ question.passage }}</p></div>
        <AudioPlayer :text="question.passage" label="Read Aloud" @played="emit('played')" />
      </div>
    </template>

    <h1>{{ question.question }}</h1>
    <OptionList :options="question.options" :selected="selected" :answer="question.answer" :reveal="reveal" :disabled="locked" @select="emit('select', $event)" />

    <section v-if="reveal" class="feedback" :class="selected === question.answer ? 'success' : 'error'" aria-live="polite">
      <strong>{{ selected === question.answer ? 'Correct' : 'Not quite' }}</strong>
      <p v-if="selected !== question.answer">Your answer: {{ selectedText ?? 'Skipped' }}<br>Correct answer: {{ answerText }}</p>
      <p>{{ question.explanation }}</p>
      <p v-if="question.chinese" class="translation">{{ question.chinese }}</p>
    </section>
  </article>
</template>
