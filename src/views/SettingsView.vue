<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { speechService } from '@/services/speechService'
import { storageService } from '@/services/storageService'

const settings = ref(storageService.load().speech)
const voices = ref<SpeechSynthesisVoice[]>([])
const saved = ref(false)
function loadVoices(): void { voices.value = speechService.getVoices() }
function save(): void { storageService.saveSpeech(settings.value); saved.value = true; window.setTimeout(() => { saved.value = false }, 1800) }
function preview(): void { speechService.speak('Your updated speech settings are ready for the next TOEIC listening question.', settings.value) }
onMounted(() => { loadVoices(); if ('speechSynthesis' in window) window.speechSynthesis.addEventListener('voiceschanged', loadVoices, { once: true }) })
</script>

<template>
  <div class="page narrow-page">
    <div class="page-title"><span class="kicker">Listening preferences</span><h1>Speech settings</h1><p>Available voices depend on your browser and operating system. English voices are detected automatically.</p></div>
    <form class="setup-card" @submit.prevent="save">
      <label>English voice<select v-model="settings.voiceURI"><option :value="undefined">Automatic (prefer en-US)</option><option v-for="voice in voices" :key="voice.voiceURI" :value="voice.voiceURI">{{ voice.name }} · {{ voice.lang }}</option></select></label>
      <label>Speed <span class="range-value">{{ settings.rate.toFixed(1) }}×</span><input v-model.number="settings.rate" type="range" min="0.6" max="1.5" step="0.1"></label>
      <label>Volume <span class="range-value">{{ Math.round(settings.volume * 100) }}%</span><input v-model.number="settings.volume" type="range" min="0" max="1" step="0.1"></label>
      <div class="form-actions"><button type="button" class="button secondary" @click="preview">▶ Preview</button><button type="submit" class="button primary">Save settings</button></div>
      <p v-if="saved" class="notice success" aria-live="polite">Settings saved on this device.</p>
    </form>
  </div>
</template>
