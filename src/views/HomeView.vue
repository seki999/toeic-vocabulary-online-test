<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { RouterLink } from 'vue-router'
import type { QuestionIndex } from '@/models'
import { loadQuestionIndex } from '@/services/questionLoader'
import { storageService } from '@/services/storageService'
import { calculateWordStatistics, scoreResult } from '@/services/statisticsService'
import StatCard from '@/components/StatCard.vue'

const index = ref<QuestionIndex>()
const error = ref('')
const state = storageService.load()
const weak = calculateWordStatistics(state.history).filter((item) => item.accuracy < 70)
const totalAnswers = state.history.reduce((sum, result) => sum + result.responses.length, 0)
const average = computed(() => {
  const correct = state.history.reduce((sum, result) => sum + scoreResult(result).correct, 0)
  return totalAnswers ? Math.round(correct / totalAnswers * 100) : 0
})
const questionSets = computed(() => [...(index.value?.sets ?? [])].sort((a, b) => a.id.localeCompare(b.id)))
const questionSetRange = computed(() => {
  if (questionSets.value.length === 0) return 'Select a question set'
  const first = questionSets.value[0].id.replace(/^set/i, '')
  const last = questionSets.value.at(-1)?.id.replace(/^set/i, '')
  return first === last ? `Select Set ${first}` : `Select Set ${first}–${last}`
})
onMounted(async () => {
  try { index.value = await loadQuestionIndex() }
  catch (reason) { error.value = reason instanceof Error ? reason.message : 'Unable to load question sets.' }
})
</script>

<template>
  <div class="page home-page">
    <section class="hero">
      <div>
        <span class="kicker">TOEIC vocabulary, understood in context</span>
        <h1>Know the word.<br><em>Use the meaning.</em></h1>
        <p>Train the vocabulary decisions that matter in meetings, travel, contracts, customer service, and the TOEIC test.</p>
        <a class="button primary large" href="#question-sets">Choose a question set <span>↓</span></a>
      </div>
      <div class="mastery-visual" aria-label="Vocabulary mastery connects vocabulary, listening, and reading">
        <div class="mastery-center">WORD<br><strong>MASTERY</strong></div>
        <span class="orbit one">VOCABULARY</span><span class="orbit two">LISTENING</span><span class="orbit three">READING</span>
      </div>
    </section>

    <section class="stats-grid" aria-label="Learning statistics">
      <StatCard label="Questions answered" :value="totalAnswers" note="All-time practice" />
      <StatCard label="Tests completed" :value="state.history.length" note="Saved on this device" />
      <StatCard label="Average accuracy" :value="`${average}%`" note="Across all skills" />
      <StatCard label="Weak words" :value="weak.length" note="Below 70% accuracy" />
    </section>

    <section id="question-sets" class="section-heading"><div><span class="kicker">Step 1 · Choose a question set</span><h2>{{ questionSetRange }}</h2></div><span v-if="index">{{ index.sets.length }} question set{{ index.sets.length === 1 ? '' : 's' }} available</span></section>
    <p v-if="error" class="notice error">{{ error }}</p>
    <div class="set-grid">
      <article v-for="set in questionSets" :key="set.id" class="set-card">
        <span class="set-number">SET {{ set.id.slice(-3) }}</span>
        <span class="set-count">{{ set.wordCount }}<small>words</small></span>
        <h3>{{ set.name }}</h3>
        <p>{{ set.description }}</p>
        <div class="set-actions">
          <RouterLink :to="{ path: '/test/setup', query: { set: set.id } }">Choose this set <span>→</span></RouterLink>
          <RouterLink :to="{ path: '/word-list', query: { set: set.id } }">Word list <span>→</span></RouterLink>
        </div>
      </article>
    </div>

    <section v-if="state.history.length" class="recent-section">
      <div class="section-heading"><div><span class="kicker">Keep momentum</span><h2>Recent tests</h2></div><RouterLink to="/history">View all →</RouterLink></div>
      <div class="history-list compact">
        <article v-for="result in state.history.slice(0, 3)" :key="result.id">
          <span class="type-badge">{{ result.testType }}</span><div><strong>{{ scoreResult(result).correct }} / {{ scoreResult(result).total }}</strong><small>{{ new Date(result.completedAt).toLocaleDateString() }}</small></div><b>{{ scoreResult(result).accuracy }}%</b>
        </article>
      </div>
    </section>
  </div>
</template>
