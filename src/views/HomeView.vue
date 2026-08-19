<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { RouterLink } from 'vue-router'
import type { QuestionIndex, TestType } from '@/models'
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
const modules: Array<{ type: TestType; icon: string; title: string; description: string }> = [
  { type: 'vocabulary', icon: 'Aa', title: 'Vocabulary Test', description: 'Collocations, usage, and meaning in context.' },
  { type: 'listening', icon: '◖)', title: 'Listening Test', description: 'Hear real workplace English before seeing the transcript.' },
  { type: 'reading', icon: '¶', title: 'Reading Test', description: 'Short TOEIC-style messages, notices, and emails.' },
  { type: 'mixed', icon: '✦', title: 'Mixed Test', description: 'Build balanced mastery across all three skills.' },
]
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
        <RouterLink class="button primary large" to="/test/setup">Start a test <span>→</span></RouterLink>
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

    <section class="section-heading"><div><span class="kicker">Choose your focus</span><h2>Four ways to practice</h2></div><span v-if="index">{{ index.sets.length }} question set available</span></section>
    <p v-if="error" class="notice error">{{ error }}</p>
    <div class="module-grid">
      <RouterLink v-for="module in modules" :key="module.type" class="module-card" :to="{ path: '/test/setup', query: { type: module.type } }">
        <span class="module-icon">{{ module.icon }}</span>
        <span class="module-number">0{{ modules.indexOf(module) + 1 }}</span>
        <h3>{{ module.title }}</h3><p>{{ module.description }}</p><strong>Configure test →</strong>
      </RouterLink>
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
