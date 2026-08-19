<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import type { QuestionIndex, TestConfig, TestType } from '@/models'
import { loadQuestionIndex } from '@/services/questionLoader'
import { storageService } from '@/services/storageService'
import { useTestStore } from '@/stores/testStore'

const route = useRoute()
const router = useRouter()
const store = useTestStore()
const index = ref<QuestionIndex>()
const error = ref('')
const previous = storageService.load().lastConfig
const requestedType = ['vocabulary', 'listening', 'reading', 'mixed'].includes(String(route.query.type)) ? route.query.type as TestType : undefined
const form = reactive<TestConfig>({
  setId: previous?.setId ?? 'set001',
  testType: requestedType ?? previous?.testType ?? 'vocabulary',
  questionCount: previous?.questionCount ?? 10,
  questionOrder: previous?.questionOrder ?? 'random',
  optionOrder: previous?.optionOrder ?? 'random',
  mode: previous?.mode ?? 'practice',
})
const selectedSet = computed(() => index.value?.sets.find((set) => set.id === form.setId))

onMounted(async () => {
  try {
    index.value = await loadQuestionIndex()
    if (!selectedSet.value && index.value.sets[0]) form.setId = index.value.sets[0].id
  } catch (reason) { error.value = reason instanceof Error ? reason.message : 'Unable to load setup.' }
})

async function start(): Promise<void> {
  if (!selectedSet.value) return
  error.value = ''
  try { await store.start(selectedSet.value, { ...form }); await router.push('/test') }
  catch (reason) { error.value = reason instanceof Error ? reason.message : 'Unable to start test.' }
}
</script>

<template>
  <div class="page narrow-page">
    <div class="page-title"><span class="kicker">Build your session</span><h1>Test setup</h1><p>Choose a set, skill, and pace. You can change these before every session.</p></div>
    <form class="setup-card" @submit.prevent="start">
      <label>Question set<select v-model="form.setId"><option v-for="set in index?.sets" :key="set.id" :value="set.id">{{ set.name }} · {{ set.wordCount }} words</option></select></label>
      <fieldset><legend>Test type</legend><div class="segmented four"><label v-for="type in (['vocabulary', 'listening', 'reading', 'mixed'] as TestType[])" :key="type"><input v-model="form.testType" type="radio" name="type" :value="type"><span>{{ type }}</span></label></div></fieldset>
      <fieldset><legend>Question count</legend><div class="segmented"><label v-for="count in ([10, 20, 30, 'all'] as const)" :key="count"><input v-model="form.questionCount" type="radio" name="count" :value="count"><span>{{ count === 'all' ? 'All' : count }}</span></label></div><small>The available questions are used when a set contains fewer than your choice.</small></fieldset>
      <div class="form-grid">
        <label>Question order<select v-model="form.questionOrder"><option value="sequential">Sequential</option><option value="random">Random</option></select></label>
        <label>Option order<select v-model="form.optionOrder"><option value="original">Original</option><option value="random">Random</option></select></label>
      </div>
      <fieldset><legend>Mode</legend><div class="mode-grid"><label><input v-model="form.mode" type="radio" value="practice"><span><strong>Practice</strong><small>See the answer and explanation after each question.</small></span></label><label><input v-model="form.mode" type="radio" value="test"><span><strong>Test</strong><small>Review your answers only after submission.</small></span></label></div></fieldset>
      <p v-if="error" class="notice error">{{ error }}</p>
      <button class="button primary large full" type="submit" :disabled="store.loading || !selectedSet">{{ store.loading ? 'Loading questions…' : 'Start test →' }}</button>
    </form>
  </div>
</template>
