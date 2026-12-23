<script setup lang="ts">
import { describeContent } from '#shared/utils/templates'
import type { QrHistoryItem } from '../composables/useQrHistory'
import { buildQrCodeUrl } from '../services/qrcode.services'

const props = defineProps<{ item: QrHistoryItem }>()
const emit = defineEmits<{
  confirm: []
  cancel: []
}>()

const createdAt = computed(() => new Date(props.item.createdAt).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' }))
</script>

<template>
  <ConfirmDialog
    title="Excluir este QR Code?"
    message="Ele será removido do histórico. Essa ação não pode ser desfeita."
    confirm-label="Excluir"
    @confirm="emit('confirm')"
    @cancel="emit('cancel')"
  >
    <img :src="buildQrCodeUrl(item.options)" :alt="`QR Code de: ${describeContent(item.options.data)}`" width="180" height="180">

    <strong class="content">{{ describeContent(item.options.data) }}</strong>
    <dl>
      <div><dt>Tamanho</dt><dd>{{ item.options.size }}×{{ item.options.size }} px</dd></div>
      <div><dt>Formato</dt><dd>{{ item.options.format.toUpperCase() }}</dd></div>
      <div><dt>Cor do código</dt><dd><span class="swatch" :style="{ background: `#${item.options.color}` }" />#{{ item.options.color }}</dd></div>
      <div><dt>Cor de fundo</dt><dd><span class="swatch" :style="{ background: `#${item.options.bgcolor}` }" />#{{ item.options.bgcolor }}</dd></div>
      <div><dt>Gerado em</dt><dd>{{ createdAt }}</dd></div>
    </dl>
  </ConfirmDialog>
</template>

<style scoped>
img { align-self: center; border: 1px solid var(--color-highlight); }
.content { display: -webkit-box; overflow: hidden; overflow-wrap: anywhere; text-align: center; -webkit-box-orient: vertical; -webkit-line-clamp: 3; line-clamp: 3; }

dl { display: grid; gap: 6px; margin: 0; font-size: 0.9375rem; }
dl div { display: flex; justify-content: space-between; gap: 16px; }
dt { color: var(--color-text-muted); }
dd { display: flex; align-items: center; gap: 8px; margin: 0; font-weight: 600; }
.swatch { width: 16px; height: 16px; border: 1px solid var(--color-field-border); border-radius: 4px; }
</style>
