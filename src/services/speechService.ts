import type { SpeechSettings } from '@/models'

export function sanitizeSpeechText(text: string): string {
  return text
    .replace(/\[IPA:[^\]]*\]/gi, '')
    .replace(/Speaker\s+\d+\s*:/gi, '')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, '')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/[*_`#>~]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
}

class SpeechService {
  getVoices(): SpeechSynthesisVoice[] {
    return window.speechSynthesis?.getVoices().filter((voice) => voice.lang.toLowerCase().startsWith('en')) ?? []
  }

  speak(text: string, settings: SpeechSettings, onEnd?: () => void): void {
    this.stop()
    const utterance = new SpeechSynthesisUtterance(sanitizeSpeechText(text))
    utterance.lang = 'en-US'
    utterance.rate = settings.rate
    utterance.volume = settings.volume
    const voices = this.getVoices()
    utterance.voice = voices.find((voice) => voice.voiceURI === settings.voiceURI)
      ?? voices.find((voice) => voice.lang.toLowerCase() === 'en-us')
      ?? voices[0]
      ?? null
    if (onEnd) utterance.onend = onEnd
    window.speechSynthesis.speak(utterance)
  }

  pause(): void { window.speechSynthesis?.pause() }
  resume(): void { window.speechSynthesis?.resume() }
  stop(): void { window.speechSynthesis?.cancel() }
}

export const speechService = new SpeechService()
