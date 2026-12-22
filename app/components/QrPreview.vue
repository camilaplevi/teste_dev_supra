<script setup lang="ts">
import type { QrCodeOptions } from '#shared/utils/qrcode'

const props = defineProps<{ imageUrl: string; options: QrCodeOptions }>()

const fileName = computed(() => `qrcode.${props.options.format}`)
</script>

<template>
  <figure class="qr-preview">
    <img :src="imageUrl" :alt="`QR Code de: ${options.data}`" :width="Math.min(options.size, 300)">
    <figcaption>{{ options.size }}×{{ options.size }} · {{ options.format.toUpperCase() }}</figcaption>
    <a :href="imageUrl" :download="fileName">Baixar</a>
  </figure>
</template>

<style scoped>
.qr-preview { display: flex; flex-direction: column; align-items: center; gap: 8px; margin: 0; }
img { max-width: 100%; height: auto; }
</style>