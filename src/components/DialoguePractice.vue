<script setup lang="ts">
import { nextTick, onBeforeUnmount, ref } from 'vue'
import type { WordDialogue } from '@/models'
import { speechService } from '@/services/speechService'
import { storageService } from '@/services/storageService'

const props = defineProps<{ dialogues: WordDialogue[] }>()
const state = ref<'idle' | 'playing' | 'paused'>('idle')
const activeDialogue = ref(-1)
const activeLine = ref(-1)
const lineElements = new Map<string, HTMLElement>()
const settings = storageService.load().speech

function lineKey(dialogueIndex: number, lineIndex: number): string {
  return `${dialogueIndex}:${lineIndex}`
}

function setLineElement(element: unknown, dialogueIndex: number, lineIndex: number): void {
  if (element instanceof HTMLElement) lineElements.set(lineKey(dialogueIndex, lineIndex), element)
}

function focusLine(dialogueIndex: number, lineIndex: number): void {
  activeDialogue.value = dialogueIndex
  activeLine.value = lineIndex
  void nextTick(() => lineElements.get(lineKey(dialogueIndex, lineIndex))?.scrollIntoView?.({ behavior: 'smooth', block: 'center' }))
}

function finish(): void {
  state.value = 'idle'
  activeDialogue.value = -1
  activeLine.value = -1
}

function speakNext(dialogueIndex: number, lineIndex: number): void {
  const dialogue = props.dialogues[dialogueIndex]
  if (!dialogue) return finish()
  const nextIndex = lineIndex === 0 ? 1 : lineIndex
  const line = dialogue.lines[nextIndex]
  if (!line) return finish()
  speechService.speakLanguage(
    line.text,
    line.language,
    settings,
    () => focusLine(dialogueIndex, nextIndex),
    () => speakNext(dialogueIndex, nextIndex + 1),
  )
}

function play(dialogueIndex: number): void {
  speechService.stop()
  state.value = 'playing'
  activeDialogue.value = dialogueIndex
  activeLine.value = -1
  speakNext(dialogueIndex, 0)
}

function pause(): void {
  speechService.pause()
  state.value = 'paused'
}

function resume(): void {
  speechService.resume()
  state.value = 'playing'
}

function stop(): void {
  speechService.stop()
  finish()
}

onBeforeUnmount(stop)
</script>

<template>
  <section class="dialogue-practice">
    <div class="section-heading">
      <div><span class="kicker">Listen with focus</span><h2>Word Dialogue Practice</h2></div>
      <span>{{ dialogues.length }} meaning modules</span>
    </div>
    <div class="dialogue-list">
      <article v-for="(dialogue, dialogueIndex) in dialogues" :key="dialogue.id" class="dialogue-card">
        <header>
          <div><span>{{ dialogue.id }}</span><h3>{{ dialogue.target }}</h3><p>{{ dialogue.partOfSpeech }} · {{ dialogue.meaning }}</p></div>
          <div class="dialogue-controls">
            <button v-if="activeDialogue !== dialogueIndex || state === 'idle'" class="button primary" type="button" @click="play(dialogueIndex)">▶ Play dialogue</button>
            <button v-else-if="state === 'playing'" class="button secondary" type="button" @click="pause">Ⅱ Pause</button>
            <button v-else class="button primary" type="button" @click="resume">▶ Resume</button>
            <button v-if="activeDialogue === dialogueIndex && state !== 'idle'" class="button ghost" type="button" @click="stop">■ Stop</button>
          </div>
        </header>
        <div class="dialogue-lines">
          <div
            v-for="(line, lineIndex) in dialogue.lines"
            :key="`${dialogue.id}-${lineIndex}`"
            :ref="(element) => setLineElement(element, dialogueIndex, lineIndex)"
            class="dialogue-line"
            :class="{ active: activeDialogue === dialogueIndex && activeLine === lineIndex, chinese: line.speaker === 2, ipa: lineIndex === 0 }"
          >
            <strong>Speaker {{ line.speaker }}</strong><span>{{ line.text }}</span>
          </div>
        </div>
      </article>
    </div>
  </section>
</template>
