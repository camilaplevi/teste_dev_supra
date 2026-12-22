<script setup lang="ts">
const { options, imageUrl, shownOptions, errors, loading, generate, show, loadIntoForm, history } = useQrCode()
</script>

<template>
  <main class="page">
    <section>
      <h1>Gerador de QR Code</h1>
      <QrForm v-model="options" :loading="loading" @submit="generate" />
      <ul v-if="errors.length" role="alert" class="errors">
        <li v-for="error in errors" :key="error">{{ error }}</li>
      </ul>
      <QrPreview v-if="imageUrl && shownOptions" :image-url="imageUrl" :options="shownOptions" />
    </section>

    <QrHistory
      :items="history.items.value"
      @show="show"
      @edit="loadIntoForm"
      @remove="history.remove"
      @clear="history.clear"
    />
  </main>
</template>

<style scoped>
.page { display: grid; gap: 32px; max-width: 1000px; margin: 0 auto; padding: 16px; }
@media (min-width: 768px) { .page { grid-template-columns: 2fr 1fr; } }
.errors { color: #b00020; }
</style>