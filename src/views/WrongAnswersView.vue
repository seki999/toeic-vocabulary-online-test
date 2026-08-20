<script setup lang="ts">
import { computed } from 'vue'
import { RouterLink, useRouter } from 'vue-router'
import type { QuestionResponse, TestConfig } from '@/models'
import { storageService } from '@/services/storageService'
import { useTestStore } from '@/stores/testStore'

const router = useRouter()
const store = useTestStore()
const wrong = computed(() => {
  const unique = new Map<string, QuestionResponse>()
  for (const result of storageService.load().history) {
    for (const response of result.responses) if (!response.correct && !unique.has(response.question.id)) unique.set(response.question.id, response)
  }
  return [...unique.values()]
})
function answerText(response: QuestionResponse, id?: string): string { return response.question.options.find((option) => option.id === id)?.text ?? 'Skipped' }
function retry(responses: QuestionResponse[]): void {
  if (!responses.length) return
  const config: TestConfig = { setId: responses[0]!.question.setId, testType: 'mixed', questionCount: 'all', questionOrder: 'random', optionOrder: 'random', mode: 'practice' }
  store.startWithQuestions(responses.map((response) => response.question), config); router.push('/test')
}
</script>

<template>
  <div class="page">
    <div class="page-title split"><div><span class="kicker">Turn misses into mastery</span><h1>Wrong answers</h1><p>The latest missed attempt for each question is shown.</p></div><button v-if="wrong.length" type="button" class="button primary" @click="retry(wrong)">Retry all wrong questions</button></div>
    <div v-if="wrong.length" class="wrong-grid"><article v-for="response in wrong" :key="response.question.id" class="surface wrong-card"><div><span class="type-badge">{{ response.question.type }}</span><strong>{{ response.question.target }}</strong></div><h2>{{ response.question.question }}</h2><dl><div><dt>Your answer</dt><dd class="bad-text">{{ answerText(response, response.selectedOptionId) }}</dd></div><div><dt>Correct answer</dt><dd class="good-text">{{ answerText(response, response.question.answer) }}</dd></div></dl><p>{{ response.question.explanation }}</p><button class="text-button" type="button" @click="retry([response])">Retry this question →</button></article></div>
    <div v-else class="empty-state surface"><h2>No wrong answers</h2><p>Complete a test and missed questions will appear here.</p><RouterLink class="button primary" :to="{ path: '/', hash: '#question-sets' }">Choose a question set</RouterLink></div>
  </div>
</template>
