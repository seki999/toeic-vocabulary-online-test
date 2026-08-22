import { createRouter, createWebHistory } from 'vue-router'
import HomeView from '@/views/HomeView.vue'
import TestSetupView from '@/views/TestSetupView.vue'
import TestView from '@/views/TestView.vue'
import ResultView from '@/views/ResultView.vue'
import HistoryView from '@/views/HistoryView.vue'
import WrongAnswersView from '@/views/WrongAnswersView.vue'
import WeakWordsView from '@/views/WeakWordsView.vue'
import SettingsView from '@/views/SettingsView.vue'
import WordListView from '@/views/WordListView.vue'

export default createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    { path: '/', component: HomeView },
    { path: '/test/setup', component: TestSetupView },
    { path: '/test', component: TestView },
    { path: '/result', component: ResultView },
    { path: '/history', component: HistoryView },
    { path: '/wrong-answers', component: WrongAnswersView },
    { path: '/weak-words', component: WeakWordsView },
    { path: '/settings', component: SettingsView },
    { path: '/word-list', component: WordListView },
    { path: '/:pathMatch(.*)*', redirect: '/' },
  ],
  scrollBehavior: (to) => to.hash ? ({ el: to.hash, top: 110 }) : ({ top: 0 }),
})
