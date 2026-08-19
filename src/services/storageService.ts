import type { PersistedState, SpeechSettings, TestConfig, TestResult } from '@/models'

export const STORAGE_KEY = 'toeic-vocabulary-test:v1'
const defaults: PersistedState = {
  version: 1,
  history: [],
  speech: { rate: 1, volume: 1 },
}

function validSpeech(value: unknown): value is SpeechSettings {
  if (!value || typeof value !== 'object') return false
  const candidate = value as Record<string, unknown>
  return typeof candidate.rate === 'number' && typeof candidate.volume === 'number'
}

export const storageService = {
  load(): PersistedState {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return structuredClone(defaults)
    try {
      const parsed = JSON.parse(raw) as Partial<PersistedState>
      if (parsed.version !== 1 || !Array.isArray(parsed.history) || !validSpeech(parsed.speech)) {
        return structuredClone(defaults)
      }
      return parsed as PersistedState
    } catch {
      return structuredClone(defaults)
    }
  },

  save(state: PersistedState): void {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  },

  addResult(result: TestResult): void {
    const state = this.load()
    state.history.unshift(result)
    state.history = state.history.slice(0, 100)
    this.save(state)
  },

  saveSpeech(speech: SpeechSettings): void {
    const state = this.load()
    state.speech = speech
    this.save(state)
  },

  saveLastConfig(lastConfig: TestConfig): void {
    const state = this.load()
    state.lastConfig = lastConfig
    this.save(state)
  },

  clearHistory(): void {
    const state = this.load()
    state.history = []
    this.save(state)
  },
}
