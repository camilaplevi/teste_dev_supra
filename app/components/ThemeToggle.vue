<script setup lang="ts">
const { toggle } = useTheme()
</script>

<template>
  <button type="button" aria-label="Alternar entre tema claro e escuro" title="Alternar tema" @click="toggle">
    <svg width="22" height="22" viewBox="0 0 22 22" aria-hidden="true">
      <circle cx="11" cy="11" r="8" fill="none" stroke="currentColor" stroke-width="2" />
      <path d="M11 3a8 8 0 0 1 0 16Z" fill="currentColor" />
    </svg>
  </button>
</template>

<style scoped>
button { display: grid; place-items: center; width: 44px; height: 44px; padding: 0; border: 1.5px solid currentColor; border-radius: 50%; background: none; }
button:hover { background: rgb(255 255 255 / 15%); }
button:focus-visible { outline-color: currentColor; }
</style>
