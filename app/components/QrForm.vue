<script setup lang="ts">
import { QR_ECC_LEVELS, QR_FORMATS, QR_LIMITS, type QrCodeOptions } from '#shared/utils/qrcode'

const options = defineModel<QrCodeOptions>({ required: true })
defineProps<{ loading: boolean }>()
const emit = defineEmits<{ submit: [] }>()

const color = computed({
  get: () => `#${options.value.color}`,
  set: (value: string) => { options.value.color = value.slice(1) },
})
const bgcolor = computed({
  get: () => `#${options.value.bgcolor}`,
  set: (value: string) => { options.value.bgcolor = value.slice(1) },
})

const eccLabels: Record<(typeof QR_ECC_LEVELS)[number], string> = {
  L: 'Baixa (7%)',
  M: 'Média (15%)',
  Q: 'Alta (25%)',
  H: 'Máxima (30%)',
}
</script>

<template>
  <form class="qr-form" @submit.prevent="emit('submit')">
    <div class="field field--full">
      <label for="qr-data">Texto ou URL</label>
      <textarea id="qr-data" v-model="options.data" :maxlength="QR_LIMITS.dataMaxLength" rows="3" />
      <small>{{ options.data.length }}/{{ QR_LIMITS.dataMaxLength }}</small>
    </div>

    <div class="field">
      <label for="qr-size">Tamanho (px)</label>
      <input
        id="qr-size"
        v-model.number="options.size"
        type="number"
        :min="QR_LIMITS.sizeMin"
        :max="QR_LIMITS.sizeMax"
        required
      >
    </div>

    <div class="field">
      <label for="qr-format">Formato</label>
      <select id="qr-format" v-model="options.format">
        <option v-for="format in QR_FORMATS" :key="format" :value="format">{{ format.toUpperCase() }}</option>
      </select>
    </div>

    <div class="field">
      <label for="qr-color">Cor do código</label>
      <div class="color-control">
        <input id="qr-color" v-model="color" type="color">
        <span>{{ color }}</span>
      </div>
    </div>

    <div class="field">
      <label for="qr-bgcolor">Cor de fundo</label>
      <div class="color-control">
        <input id="qr-bgcolor" v-model="bgcolor" type="color">
        <span>{{ bgcolor }}</span>
      </div>
    </div>

    <div class="field">
      <label for="qr-ecc">Correção de erro</label>
      <select id="qr-ecc" v-model="options.ecc">
        <option v-for="level in QR_ECC_LEVELS" :key="level" :value="level">{{ eccLabels[level] }}</option>
      </select>
    </div>

    <div class="field">
      <label for="qr-margin">Margem (px)</label>
      <input
        id="qr-margin"
        v-model.number="options.margin"
        type="number"
        :min="QR_LIMITS.marginMin"
        :max="QR_LIMITS.marginMax"
        required
      >
    </div>

    <button class="submit field--full" :disabled="loading">{{ loading ? 'Gerando...' : 'Gerar QR Code' }}</button>
  </form>
</template>

<style scoped>
.qr-form { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 18px 14px; }
.field { display: flex; flex-direction: column; justify-content: flex-end; gap: 6px; min-width: 0; }
.field--full { grid-column: 1 / -1; }
label { font-weight: 600; }
small { align-self: flex-end; color: var(--color-text-muted); }

textarea,
select,
input[type='number'] { width: 100%; min-height: var(--control-height); padding: 0 12px; border: 1.5px solid var(--color-field-border); border-radius: var(--radius-control); background: var(--color-surface); }
textarea { padding-block: 12px; resize: vertical; }

.color-control { display: flex; align-items: center; gap: 10px; min-height: var(--control-height); padding: 0 8px; border: 1.5px solid var(--color-field-border); border-radius: var(--radius-control); }
.color-control input { flex: none; width: 40px; height: 32px; padding: 0; border: 0; background: none; cursor: pointer; }
.color-control span { overflow: hidden; text-overflow: ellipsis; color: var(--color-text-muted); font-size: 0.875rem; }

.submit { min-height: 52px; border: 0; border-radius: 12px; background: var(--color-action); color: var(--color-on-action); font-size: 1.0625rem; font-weight: 700; }
.submit:hover:not(:disabled) { background: var(--color-action-hover); }
.submit:disabled { background: var(--color-accent-soft); }

@media (max-width: 339px) { .qr-form { grid-template-columns: minmax(0, 1fr); } }
@media (min-width: 600px) { .qr-form { grid-template-columns: repeat(3, minmax(0, 1fr)); } }
</style>
