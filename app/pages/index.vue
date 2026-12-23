<script setup lang="ts">
const { content, options, imageUrl, shownOptions, errors, loading, notice, generate, showFromHistory, loadIntoForm, removeFromHistory, clearHistory, history } = useQrCode()
</script>

<template>
  <main class="page">
    <div class="intro">
      <h1>Transforme textos e links em QR Code</h1>
      <p>Informe o conteúdo, ajuste a aparência e baixe a imagem.</p>
    </div>

    <div class="workspace">
      <section class="card" aria-label="Configurações do QR Code">
        <QrForm v-model="options" v-model:content="content" :loading="loading" @submit="generate" />
        <ul v-if="errors.length" role="alert" class="errors">
          <li v-for="error in errors" :key="error">{{ error }}</li>
        </ul>
      </section>

      <QrPreview :image-url="imageUrl" :options="shownOptions" :loading="loading" />
    </div>

    <QrHistory
      :items="history.items.value"
      :active-options="shownOptions"
      @show="showFromHistory"
      @edit="loadIntoForm"
      @remove="removeFromHistory"
      @clear="clearHistory"
    />

    <p role="status" class="notice">{{ notice }}</p>
  </main>
</template>

<style scoped>
.page { display: grid; grid-template-columns: minmax(0, 1fr); gap: 24px; max-width: 1120px; margin: 0 auto; padding: 24px 16px 88px; }
.intro h1 { margin: 0; color: var(--color-primary); font-size: clamp(1.6rem, 1.2rem + 1.8vw, 2.125rem); line-height: 1.2; letter-spacing: -0.02em; }
.intro p { margin: 6px 0 0; color: var(--color-text-muted); }
.workspace { display: grid; grid-template-columns: minmax(0, 1fr); gap: 16px; }
.errors { margin: 16px 0 0; padding: 12px 16px 12px 32px; border-radius: var(--radius-control); background: var(--color-danger-soft); color: var(--color-danger); }
.notice { position: fixed; bottom: 16px; left: 50%; transform: translateX(-50%); width: max-content; max-width: calc(100% - 32px); margin: 0; padding: 12px 18px; border-radius: 12px; background: var(--color-text); color: var(--color-on-primary); font-weight: 600; }
.notice:empty { display: none; }

@media (min-width: 600px) { .page { gap: 32px; padding: 40px 24px 88px; } }
@media (min-width: 900px) { .workspace { grid-template-columns: minmax(0, 1.8fr) minmax(320px, 1fr); gap: 24px; } }
</style>
