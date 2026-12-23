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
      <input id="qr-color" v-model="color" type="color">
    </div>

    <div class="field">
      <label for="qr-bgcolor">Cor de fundo</label>
      <input id="qr-bgcolor" v-model="bgcolor" type="color">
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

    <button class="field--full" :disabled="loading">{{ loading ? 'Gerando...' : 'Gerar QR Code' }}</button>
  </form>
</template>

<style scoped>
.qr-form { display: grid; grid-template-columns: repeat(auto-fit, minmax(140px, 1fr)); gap: 12px; }
.field { display: flex; flex-direction: column; gap: 4px; }
.field--full { grid-column: 1 / -1; }
small { align-self: flex-end; color: #666; }
</style>