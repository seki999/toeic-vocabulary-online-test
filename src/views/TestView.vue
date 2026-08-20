<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import ProgressBar from '@/components/ProgressBar.vue'
import QuestionCard from '@/components/QuestionCard.vue'
import { speechService } from '@/services/speechService'
import { useTestStore } from '@/stores/testStore'

const store = useTestStore()
const router = useRouter()
const answered = computed(() => Boolean(store.currentResponse?.selectedOptionId))
const reveal = computed(() => store.config?.mode === 'practice' && answered.value)

function select(id: string): void {
  if (reveal.value) return
  store.answer(id)
}
function advance(): void {
  speechService.stop()
  if (store.isLast) submit()
  else store.next()
}
function submit(): void { store.finish(); router.push('/result') }
function handleKey(event: KeyboardEvent): void {
  if (['INPUT', 'SELECT', 'TEXTAREA'].includes((event.target as HTMLElement).tagName)) return
  const keyMap: Record<string, number> = { '1': 0, a: 0, '2': 1, b: 1, '3': 2, c: 2, '4': 3, d: 3 }
  const optionIndex = keyMap[event.key.toLowerCase()]
  if (optionIndex !== undefined) {
    const option = store.currentQuestion?.options[optionIndex]
    if (option) select(option.id)
  } else if (event.key === 'Enter' && answered.value) advance()
}
onMounted(() => { if (!store.currentQuestion) router.replace('/test/setup'); window.addEventListener('keydown', handleKey) })
onBeforeUnmount(() => { window.removeEventListener('keydown', handleKey); speechService.stop() })
</script>

<template>
  <div v-if="store.currentQuestion && store.currentResponse && store.config" class="page test-page">
    <div class="test-topbar"><button type="button" class="text-button" @click="router.push({ path: '/test/setup', query: { set: store.config.setId, type: store.config.testType } })">← Exit test</button><span class="test-mode">{{ store.config.mode }} mode</span><span>{{ store.responses.filter(r => r.selectedOptionId).length }} answered</span></div>
    <ProgressBar :current="store.currentIndex + 1" :total="store.questions.length" />
    <QuestionCard
      :question="store.currentQuestion"
      :selected="store.currentResponse.selectedOptionId"
      :reveal="reveal"
      :locked="reveal"
      @select="select"
      @played="store.markPlayed"
      @transcript="store.markTranscriptOpened"
    />
    <div class="test-actions">
      <button v-if="store.config.mode === 'test' && store.currentIndex > 0" type="button" class="button secondary" @click="store.previous">← Previous</button>
      <span class="keyboard-hint">Keys: 1–4 / A–D · Enter to continue</span>
      <button type="button" class="button primary" :disabled="store.config.mode === 'practice' && !answered" @click="advance">{{ store.isLast ? 'Submit test' : reveal ? 'Next question →' : 'Next →' }}</button>
    </div>
  </div>
</template>
