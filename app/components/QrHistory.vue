<script setup lang="ts">
import { QR_DEFAULTS, type QrCodeOptions } from '#shared/utils/qrcode'
import { describeContent } from '#shared/utils/templates'
import { sameOptions, type QrHistoryItem } from '../composables/useQrHistory'
import { buildQrCodeUrl } from '../services/qrcode.services'

const props = defineProps<{
  items: readonly QrHistoryItem[]
  activeOptions: QrCodeOptions | null
}>()
const emit = defineEmits<{
  show: [options: QrCodeOptions]
  edit: [options: QrCodeOptions]
  remove: [id: string]
  clear: []
}>()

const itemToRemove = ref<QrHistoryItem | null>(null)

function confirmRemoval() {
  if (itemToRemove.value) emit('remove', itemToRemove.value.id)
  itemToRemove.value = null
}

const isClearing = ref(false)
const clearMessage = computed(() => props.items.length === 1
  ? 'O único QR Code do histórico será removido. Essa ação não pode ser desfeita.'
  : `Os ${props.items.length} QR Codes do histórico serão removidos. Essa ação não pode ser desfeita.`)

function confirmClear() {
  emit('clear')
  isClearing.value = false
}

const track = ref<HTMLElement | null>(null)
const { canGoBack, canGoForward, update, goBack, goForward, goToStart } = useCarousel(track)

watch(() => props.items, (items, previous) => {
  const added = items.length > 0 && !previous.some((item) => item.id === items[0]?.id)
  if (added) goToStart()
  update()
}, { flush: 'post' })

function isActive(options: QrCodeOptions): boolean {
  return props.activeOptions !== null && sameOptions(props.activeOptions, options)
}

function thumbnailUrl(options: QrCodeOptions): string {
  return buildQrCodeUrl({ ...options, size: 96, margin: QR_DEFAULTS.margin, format: 'png' })
}
</script>

<template>
  <section class="qr-history" aria-labelledby="history-title">
    <header>
      <div>
        <h2 id="history-title">Histórico recente</h2>
        <p v-if="items.length">Clique em um item para exibi-lo novamente.</p>
        <p v-else>Os QR Codes gerados aparecerão aqui.</p>
      </div>
      <div v-if="items.length" class="controls">
        <button type="button" class="action" @click="isClearing = true">Limpar</button>
        <div v-if="canGoBack || canGoForward" class="arrows">
          <button type="button" class="arrow" aria-label="Ver itens anteriores" :disabled="!canGoBack" @click="goBack">
            <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true"><path d="M12.5 4 6.5 10l6 6" /></svg>
          </button>
          <button type="button" class="arrow" aria-label="Ver próximos itens" :disabled="!canGoForward" @click="goForward">
            <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true"><path d="m7.5 4 6 6-6 6" /></svg>
          </button>
        </div>
      </div>
    </header>

    <ul v-if="items.length" ref="track" @scroll.passive="update">
      <li v-for="item in items" :key="item.id" :class="{ active: isActive(item.options) }">
        <button type="button" class="item" :title="'Exibir: ' + describeContent(item.options.data)" @click="emit('show', item.options)">
          <img :src="thumbnailUrl(item.options)" alt="" width="64" height="64" loading="lazy">
          <span class="content">{{ describeContent(item.options.data) }}</span>
          <span class="meta">{{ item.options.size }}px · {{ item.options.format.toUpperCase() }}</span>
        </button>
        <div class="actions">
          <button type="button" class="action" :aria-label="'Editar ' + describeContent(item.options.data)" @click="emit('edit', item.options)">Editar</button>
          <button type="button" class="action action--danger" :aria-label="'Excluir ' + describeContent(item.options.data)" @click="itemToRemove = item">Excluir</button>
        </div>
      </li>
    </ul>

    <QrDeleteDialog v-if="itemToRemove" :item="itemToRemove" @confirm="confirmRemoval" @cancel="itemToRemove = null" />
    <ConfirmDialog
      v-if="isClearing"
      title="Limpar todo o histórico?"
      :message="clearMessage"
      confirm-label="Limpar"
      @confirm="confirmClear"
      @cancel="isClearing = false"
    />
  </section>
</template>

<style scoped>
header { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 16px; }
h2 { margin: 0; color: var(--color-primary); font-size: 1.3125rem; }
header p { margin: 2px 0 0; color: var(--color-text-muted); }

ul { --gap: 16px; --visible: 1; display: flex; gap: var(--gap); margin: 12px -4px 0; padding: 4px 4px 12px; overflow-x: auto; overscroll-behavior-x: contain; scroll-behavior: smooth; scroll-padding-inline: 4px; scroll-snap-type: x mandatory; scrollbar-width: thin; scrollbar-color: var(--color-accent-soft) transparent; list-style: none; }
li { display: flex; flex: 0 0 calc((100% - var(--gap) * (var(--visible) - 1)) / var(--visible)); flex-direction: column; min-width: 0; scroll-snap-align: start; border: 1px solid var(--color-highlight); border-radius: 14px; background: var(--color-surface); }
li.active { background: var(--color-highlight); }

.controls { display: flex; align-items: center; gap: 8px; margin-left: auto; }
.arrows { display: flex; gap: 8px; }
.arrow { display: grid; place-items: center; width: 44px; height: 44px; padding: 0; border: 1.5px solid var(--color-primary); border-radius: 50%; background: var(--color-surface); color: var(--color-primary); }
.arrow:hover:not(:disabled) { background: var(--color-primary); color: var(--color-on-primary); }
.arrow:disabled { opacity: 0.35; }
.arrow svg { fill: none; stroke: currentColor; stroke-width: 2.5; stroke-linecap: round; stroke-linejoin: round; }

.item { display: grid; grid-template-columns: 64px minmax(0, 1fr); column-gap: 14px; width: 100%; padding: 14px 14px 6px; border: 0; border-radius: 14px; background: none; text-align: left; }
.item img { grid-row: span 2; border: 1px solid var(--color-highlight); }
.content { align-self: end; overflow: hidden; font-weight: 600; text-overflow: ellipsis; white-space: nowrap; }
.item:hover .content { text-decoration: underline; }
.meta { color: var(--color-text-muted); font-size: 0.875rem; }

.actions { display: flex; justify-content: flex-end; padding: 0 6px 6px; }
.action { min-height: 44px; padding: 0 12px; border: 0; border-radius: var(--radius-control); background: none; color: var(--color-primary); font-weight: 700; }
.action:hover { text-decoration: underline; }
.action--danger { color: var(--color-danger); }

@media (min-width: 600px) { ul { --visible: 2; } }
@media (min-width: 900px) { ul { --visible: 3; } }
@media (prefers-reduced-motion: reduce) { ul { scroll-behavior: auto; } }
</style>
