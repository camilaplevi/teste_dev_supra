<script setup lang="ts">
const { options, imageUrl, shownOptions, errors, loading, notice, generate, showFromHistory, loadIntoForm, history } = useQrCode()
</script>

<template>
  <main class="page">
    <section>
      <h1>QR Code Studio</h1>
      <QrForm v-model="options" :loading="loading" @submit="generate" />
      <ul v-if="errors.length" role="alert" class="errors">
        <li v-for="error in errors" :key="error">{{ error }}</li>
      </ul>
      <QrPreview v-if="imageUrl && shownOptions" :image-url="imageUrl" :options="shownOptions" />
    </section>

    <QrHistory
      :items="history.items.value"
      @show="showFromHistory"
      @edit="loadIntoForm"
      @remove="history.remove"
      @clear="history.clear"
    />

    <p role="status" class="notice">{{ notice }}</p>
  </main>
</template>

<style scoped>
.page { display: grid; gap: 32px; max-width: 1000px; margin: 0 auto; padding: 16px; }
@media (min-width: 768px) { .page { grid-template-columns: 2fr 1fr; } }
.errors { color: #b00020; }
.notice { position: fixed; bottom: 16px; left: 50%; transform: translateX(-50%); margin: 0; padding: 12px 16px; border-radius: 8px; background: #1f2937; color: #fff; }
.notice:empty { display: none; }
</style>