<script setup lang="ts">
const { options, imageUrl, errors, loading, generate } = useQrCode()
</script>

<template>
  <main>
    <form @submit.prevent="generate">
      <label for="data">Conteúdo</label>
      <input id="data" v-model="options.data">
      <button :disabled="loading">{{ loading ? 'Gerando...' : 'Gerar' }}</button>
    </form>
    <ul v-if="errors.length" role="alert">
      <li v-for="error in errors" :key="error">{{ error }}</li>
    </ul>
    <img v-if="imageUrl" :src="imageUrl" alt="QR Code gerado">
  </main>
</template>
