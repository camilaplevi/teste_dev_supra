<script setup lang="ts">
import { QR_DEFAULTS, type QrCodeOptions } from '#shared/utils/qrcode'
import type { QrHistoryItem } from '../composables/useQrHistory'
import { buildQrCodeUrl } from '../services/qrcode.services'

defineProps<{ items: readonly QrHistoryItem[] }>()
const emit = defineEmits<{
  show: [options: QrCodeOptions]
  edit: [options: QrCodeOptions]
  remove: [id: string]
  clear: []
}>()

function thumbnailUrl(options: QrCodeOptions): string {
  return buildQrCodeUrl({ ...options, size: 96, margin: QR_DEFAULTS.margin, format: 'png' })
}
</script>

<template>
  <section class="qr-history" aria-labelledby="history-title">
    <header>
      <h2 id="history-title">Histórico recente</h2>
      <button v-if="items.length" type="button" @click="emit('clear')">Limpar</button>
    </header>

    <p v-if="!items.length">Os QR Codes gerados aparecerão aqui.</p>

    <ul v-else>
      <li v-for="item in items" :key="item.id">
        <button type="button" class="item" :title="'Exibir: ' + item.options.data" @click="emit('show', item.options)">
          <img :src="thumbnailUrl(item.options)" alt="" width="48" height="48" loading="lazy">
          <span class="content">{{ item.options.data }}</span>
          <span class="meta">{{ item.options.size }}px · {{ item.options.format.toUpperCase() }}</span>
        </button>
        <button type="button" @click="emit('edit', item.options)">Editar</button>
        <button type="button" :aria-label="'Remover ' + item.options.data" @click="emit('remove', item.id)">×</button>
      </li>
    </ul>
  </section>
</template>

<style scoped>
header { display: flex; justify-content: space-between; align-items: center; }
ul { list-style: none; padding: 0; display: flex; flex-direction: column; gap: 8px; }
li { display: flex; gap: 4px; }
.item { flex: 1; display: grid; grid-template-columns: 48px 1fr; column-gap: 8px; text-align: left; min-width: 0; }
.item img { grid-row: span 2; }
.content { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.meta { font-size: 0.8em; color: #666; }
</style>