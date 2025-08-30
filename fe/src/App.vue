<template>
  <v-app>
    <NavBar />
    <v-main>
      <RouterView />
    </v-main>
  </v-app>
</template>

<script setup>
import { RouterView } from 'vue-router';
import NavBar from '@/components/NavBar.vue';
</script>

<style scoped>
/* 기존 스타일 유지 가능 */
header {
  padding: 1rem;
  text-align: center;
}

nav a.router-link-exact-active {
  color: var(--color-text);
}

nav a {
  margin: 0 0.5rem;
  text-decoration: none;
  color: inherit;
}
</style>
