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
  getVoices(language = 'en'): SpeechSynthesisVoice[] {
    return window.speechSynthesis?.getVoices().filter((voice) => voice.lang.toLowerCase().startsWith(language.toLowerCase())) ?? []
  }

  speak(text: string, settings: SpeechSettings, onEnd?: () => void): void {
    this.speakLanguage(text, 'en-US', settings, undefined, onEnd)
  }

  speakLanguage(text: string, language: 'en-US' | 'zh-CN', settings: SpeechSettings, onStart?: () => void, onEnd?: () => void): void {
    this.stop()
    const utterance = new SpeechSynthesisUtterance(sanitizeSpeechText(text))
    utterance.lang = language
    utterance.rate = settings.rate
    utterance.volume = settings.volume
    const languagePrefix = language.split('-')[0]
    const voices = this.getVoices(languagePrefix)
    utterance.voice = language === 'en-US' ? voices.find((voice) => voice.voiceURI === settings.voiceURI)
      ?? voices.find((voice) => voice.lang.toLowerCase() === language.toLowerCase())
      ?? voices[0]
      ?? null
      : voices.find((voice) => voice.lang.toLowerCase() === language.toLowerCase()) ?? voices[0] ?? null
    if (onStart) utterance.onstart = onStart
    if (onEnd) utterance.onend = onEnd
    window.speechSynthesis.speak(utterance)
  }

  pause(): void { window.speechSynthesis?.pause() }
  resume(): void { window.speechSynthesis?.resume() }
  stop(): void { window.speechSynthesis?.cancel() }
}

export const speechService = new SpeechService()
