import { computed, ref } from 'vue'
import { defineStore } from 'pinia'
import type { Question, QuestionResponse, QuestionSetIndex, TestConfig, TestResult } from '@/models'
import { loadQuestions } from '@/services/questionLoader'
import { storageService } from '@/services/storageService'
import { shuffle } from '@/utils/shuffle'

function prepareQuestions(source: Question[], config: TestConfig): Question[] {
  const ordered = config.questionOrder === 'random' ? shuffle(source) : [...source]
  const limited = config.questionCount === 'all' ? ordered : ordered.slice(0, config.questionCount)
  return limited.map((question) => ({
    ...question,
    options: config.optionOrder === 'random' ? shuffle(question.options) : [...question.options],
  }))
}

export const useTestStore = defineStore('test', () => {
  const config = ref<TestConfig>()
  const questions = ref<Question[]>([])
  const responses = ref<QuestionResponse[]>([])
  const currentIndex = ref(0)
  const startedAt = ref('')
  const loading = ref(false)

  const currentQuestion = computed(() => questions.value[currentIndex.value])
  const currentResponse = computed(() => responses.value[currentIndex.value])
  const isLast = computed(() => currentIndex.value === questions.value.length - 1)

  function initialize(nextQuestions: Question[], nextConfig: TestConfig): void {
    config.value = nextConfig
    questions.value = prepareQuestions(nextQuestions, nextConfig)
    responses.value = questions.value.map((question) => ({ question, correct: false, playedCount: 0, transcriptOpened: false }))
    currentIndex.value = 0
    startedAt.value = new Date().toISOString()
    storageService.saveLastConfig(nextConfig)
  }

  async function start(set: QuestionSetIndex, nextConfig: TestConfig): Promise<void> {
    loading.value = true
    try { initialize(await loadQuestions(set, nextConfig.testType), nextConfig) }
    finally { loading.value = false }
  }

  function startWithQuestions(nextQuestions: Question[], nextConfig: TestConfig): void {
    initialize(nextQuestions, nextConfig)
  }

  function answer(optionId: string): void {
    const response = currentResponse.value
    if (!response) return
    response.selectedOptionId = optionId
    response.correct = optionId === response.question.answer
  }

  function markPlayed(): void { if (currentResponse.value) currentResponse.value.playedCount += 1 }
  function markTranscriptOpened(): void { if (currentResponse.value) currentResponse.value.transcriptOpened = true }
  function next(): void { if (!isLast.value) currentIndex.value += 1 }
  function previous(): void { if (currentIndex.value > 0) currentIndex.value -= 1 }

  function finish(): TestResult {
    if (!config.value) throw new Error('No active test configuration')
    const result: TestResult = {
      id: crypto.randomUUID(),
      setId: config.value.setId,
      testType: config.value.testType,
      mode: config.value.mode,
      startedAt: startedAt.value,
      completedAt: new Date().toISOString(),
      responses: structuredClone(responses.value),
    }
    storageService.addResult(result)
    return result
  }

  return { config, questions, responses, currentIndex, currentQuestion, currentResponse, isLast, loading, start, startWithQuestions, answer, markPlayed, markTranscriptOpened, next, previous, finish }
})
