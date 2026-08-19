<script setup lang="ts">
import { onBeforeUnmount, ref } from 'vue'
import { speechService } from '@/services/speechService'
import { storageService } from '@/services/storageService'

const props = defineProps<{ text: string; label?: string }>()
const emit = defineEmits<{ played: [] }>()
const state = ref<'idle' | 'playing' | 'paused'>('idle')
const settings = storageService.load().speech

function play(): void {
  emit('played')
  state.value = 'playing'
  speechService.speak(props.text, settings, () => { state.value = 'idle' })
}
function pause(): void { speechService.pause(); state.value = 'paused' }
function resume(): void { speechService.resume(); state.value = 'playing' }
function stop(): void { speechService.stop(); state.value = 'idle' }
onBeforeUnmount(stop)
</script>

<template>
  <div class="audio-player" aria-label="Speech controls">
    <button v-if="state === 'idle'" type="button" class="button primary" aria-label="Play English audio" @click="play">▶ {{ label ?? 'Play' }}</button>
    <button v-if="state === 'playing'" type="button" class="button secondary" aria-label="Pause audio" @click="pause">Ⅱ Pause</button>
    <button v-if="state === 'paused'" type="button" class="button secondary" aria-label="Resume audio" @click="resume">▶ Resume</button>
    <button type="button" class="button ghost" aria-label="Replay audio" @click="play">↻ Replay</button>
    <button v-if="state !== 'idle'" type="button" class="button ghost" aria-label="Stop audio" @click="stop">■ Stop</button>
  </div>
</template>
