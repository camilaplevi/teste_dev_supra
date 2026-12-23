<script setup lang="ts">
import type { QrCodeOptions } from '#shared/utils/qrcode'
import { describeContent } from '#shared/utils/templates'

const props = defineProps<{
  imageUrl: string | null
  options: QrCodeOptions | null
  loading: boolean
}>()

const fileName = computed(() => `qrcode.${props.options?.format ?? 'png'}`)
</script>

<template>
  <section class="card qr-preview" aria-label="Resultado" :aria-busy="loading">
    <template v-if="loading">
      <div class="placeholder"><span class="spinner" /></div>
      <strong>Gerando seu QR Code...</strong>
    </template>

    <figure v-else-if="imageUrl && options">
      <img :src="imageUrl" :alt="`QR Code de: ${describeContent(options.data)}`" :width="Math.min(options.size, 300)">
      <figcaption>
        <strong>{{ describeContent(options.data) }}</strong>
        <span>{{ options.size }}×{{ options.size }} · {{ options.format.toUpperCase() }}</span>
      </figcaption>
      <a :href="imageUrl" :download="fileName">Baixar</a>
    </figure>

    <template v-else>
      <strong>Seu QR Code aparece aqui</strong>
      <p>Preencha o formulário e clique em Gerar QR Code.</p>
    </template>
  </section>
</template>

<style scoped>
.qr-preview { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 16px; min-height: 280px; text-align: center; }
.qr-preview p { margin: 0; color: var(--color-text-muted); }

figure { display: flex; flex-direction: column; align-items: center; gap: 16px; width: 100%; margin: 0; }
img { max-width: 100%; height: auto; border: 1px solid var(--color-highlight); }
figcaption { display: flex; flex-direction: column; gap: 2px; width: 100%; }
figcaption strong { display: -webkit-box; overflow: hidden; overflow-wrap: anywhere; -webkit-box-orient: vertical; -webkit-line-clamp: 3; line-clamp: 3; }
figcaption span { color: var(--color-text-muted); font-size: 0.875rem; }

a { display: flex; align-items: center; justify-content: center; width: 100%; max-width: 300px; min-height: var(--control-height); border-radius: var(--radius-control); background: var(--color-primary); color: var(--color-on-primary); font-weight: 600; text-decoration: none; }
a:hover { background: var(--color-primary-hover); }

.placeholder { display: grid; place-items: center; width: min(100%, 220px); aspect-ratio: 1; border-radius: 12px; background: var(--color-highlight); }
.spinner { width: 40px; height: 40px; border: 5px solid var(--color-primary); border-right-color: transparent; border-radius: 50%; animation: spin 0.9s linear infinite; }

@keyframes spin { to { transform: rotate(360deg); } }
@media (prefers-reduced-motion: reduce) { .spinner { animation: none; } }
</style>
