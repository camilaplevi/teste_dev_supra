<script setup lang="ts">
import { describeContent } from '#shared/utils/templates'
import type { QrHistoryItem } from '../composables/useQrHistory'
import { buildQrCodeUrl } from '../services/qrcode.services'

const props = defineProps<{ item: QrHistoryItem }>()
const emit = defineEmits<{
  confirm: []
  cancel: []
}>()

const dialog = ref<HTMLDialogElement | null>(null)
const createdAt = computed(() => new Date(props.item.createdAt).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' }))

onMounted(() => dialog.value?.showModal())

function onClose() {
  if (dialog.value?.returnValue === 'confirm') emit('confirm')
  else emit('cancel')
}
</script>

<template>
  <dialog ref="dialog" aria-labelledby="delete-title" @close="onClose" @click.self="dialog?.close()">
    <form method="dialog">
      <h2 id="delete-title">Excluir este QR Code?</h2>
      <p>Ele será removido do histórico. Essa ação não pode ser desfeita.</p>

      <img :src="buildQrCodeUrl(item.options)" :alt="`QR Code de: ${describeContent(item.options.data)}`" width="180" height="180">

      <strong class="content">{{ describeContent(item.options.data) }}</strong>
      <dl>
        <div><dt>Tamanho</dt><dd>{{ item.options.size }}×{{ item.options.size }} px</dd></div>
        <div><dt>Formato</dt><dd>{{ item.options.format.toUpperCase() }}</dd></div>
        <div><dt>Cor do código</dt><dd><span class="swatch" :style="{ background: `#${item.options.color}` }" />#{{ item.options.color }}</dd></div>
        <div><dt>Cor de fundo</dt><dd><span class="swatch" :style="{ background: `#${item.options.bgcolor}` }" />#{{ item.options.bgcolor }}</dd></div>
        <div><dt>Gerado em</dt><dd>{{ createdAt }}</dd></div>
      </dl>

      <div class="buttons">
        <button value="cancel" class="cancel" autofocus>Cancelar</button>
        <button value="confirm" class="confirm">Excluir</button>
      </div>
    </form>
  </dialog>
</template>

<style scoped>
dialog { width: min(440px, calc(100% - 32px)); max-height: calc(100dvh - 32px); padding: 0; border: 0; border-radius: var(--radius-card); background: var(--color-surface); color: var(--color-text); }
dialog::backdrop { background: var(--color-backdrop); }

form { display: flex; flex-direction: column; gap: 16px; padding: 24px; }
h2 { margin: 0; color: var(--color-primary); font-size: 1.3125rem; }
p { margin: -8px 0 0; color: var(--color-text-muted); }
img { align-self: center; border: 1px solid var(--color-highlight); }
.content { display: -webkit-box; overflow: hidden; overflow-wrap: anywhere; text-align: center; -webkit-box-orient: vertical; -webkit-line-clamp: 3; line-clamp: 3; }

dl { display: grid; gap: 6px; margin: 0; font-size: 0.9375rem; }
dl div { display: flex; justify-content: space-between; gap: 16px; }
dt { color: var(--color-text-muted); }
dd { display: flex; align-items: center; gap: 8px; margin: 0; font-weight: 600; }
.swatch { width: 16px; height: 16px; border: 1px solid var(--color-field-border); border-radius: 4px; }

.buttons { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; }
.buttons button { min-height: var(--control-height); border-radius: var(--radius-control); font-weight: 700; }
.cancel { border: 1.5px solid var(--color-primary); background: var(--color-surface); color: var(--color-primary); }
.confirm { border: 0; background: var(--color-danger); color: var(--color-on-primary); }
.buttons button:hover { filter: brightness(0.93); }
</style>
