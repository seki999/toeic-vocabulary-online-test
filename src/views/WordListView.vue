<script setup lang="ts">
import MarkdownIt from 'markdown-it'
import { computed, onMounted, ref } from 'vue'
import { RouterLink, useRoute, useRouter } from 'vue-router'
import type { QuestionSetIndex, WordDialogue } from '@/models'
import { loadDialogues, loadQuestionIndex, loadWordList } from '@/services/questionLoader'
import DialoguePractice from '@/components/DialoguePractice.vue'

const route = useRoute()
const router = useRouter()
const selectedSet = ref<QuestionSetIndex>()
const content = ref('')
const dialogues = ref<WordDialogue[]>([])
const error = ref('')
const markdown = new MarkdownIt({ html: false, linkify: false, typographer: false })
const renderedContent = computed(() => markdown.render(content.value))

onMounted(async () => {
  try {
    const index = await loadQuestionIndex()
    const requestedSet = typeof route.query.set === 'string' ? route.query.set : ''
    selectedSet.value = index.sets.find((set) => set.id === requestedSet)
    if (!selectedSet.value) {
      await router.replace({ path: '/', hash: '#question-sets' })
      return
    }
    ;[content.value, dialogues.value] = await Promise.all([loadWordList(selectedSet.value), loadDialogues(selectedSet.value)])
  } catch (reason) {
    error.value = reason instanceof Error ? reason.message : 'Unable to load the word list.'
  }
})
</script>

<template>
  <div class="page word-list-page">
    <div v-if="selectedSet" class="page-title split">
      <div>
        <span class="kicker">Vocabulary reference</span>
        <h1>{{ selectedSet.name }} Word List</h1>
        <p>British and American pronunciation, part of speech, Chinese meaning, and common collocations.</p>
      </div>
      <div class="word-list-nav">
        <RouterLink class="button secondary" :to="{ path: '/', hash: '#question-sets' }">All sets</RouterLink>
        <RouterLink class="button primary" :to="{ path: '/test/setup', query: { set: selectedSet.id } }">Start test →</RouterLink>
      </div>
    </div>
    <p v-if="error" class="notice error">{{ error }}</p>
    <section v-else-if="content" class="surface word-list-surface">
      <div class="word-list-content" v-html="renderedContent"></div>
    </section>
    <DialoguePractice v-if="dialogues.length" :dialogues="dialogues" />
  </div>
</template>
