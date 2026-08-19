<script setup lang="ts">
import { RouterLink, RouterView } from 'vue-router'
</script>

<template>
  <div class="app-shell">
    <header class="site-header">
      <RouterLink class="brand" to="/" aria-label="TOEIC Vocabulary Online Test home">
        <span class="brand-mark">TV</span>
        <span><strong>TOEIC Vocabulary</strong><small>Online Test</small></span>
      </RouterLink>
      <nav aria-label="Primary navigation">
        <RouterLink to="/">Dashboard</RouterLink>
        <RouterLink to="/history">History</RouterLink>
        <RouterLink to="/wrong-answers">Wrong Answers</RouterLink>
        <RouterLink to="/weak-words">Weak Words</RouterLink>
        <RouterLink to="/settings">Settings</RouterLink>
      </nav>
    </header>
    <main><RouterView /></main>
    <footer>Context first. Listen closely. Read with purpose.</footer>
  </div>
</template>
