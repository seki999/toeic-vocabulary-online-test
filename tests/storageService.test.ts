import { beforeEach, describe, expect, it } from 'vitest'
import { STORAGE_KEY, storageService } from '../src/services/storageService'

describe('storageService', () => {
  beforeEach(() => localStorage.clear())
  it('returns versioned defaults when storage is empty or corrupt', () => {
    expect(storageService.load()).toMatchObject({ version: 1, history: [], speech: { rate: 1, volume: 1 } })
    localStorage.setItem(STORAGE_KEY, '{bad json')
    expect(storageService.load().history).toEqual([])
  })
  it('persists speech settings without removing history structure', () => {
    storageService.saveSpeech({ rate: 0.8, volume: 0.6, voiceURI: 'voice-1' })
    expect(storageService.load()).toMatchObject({ version: 1, history: [], speech: { rate: 0.8, volume: 0.6, voiceURI: 'voice-1' } })
  })
})
