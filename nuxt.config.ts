// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2026-12-01',

  nitro: {
    preset: 'bun',
  },

  runtimeConfig: {
    qrApiBaseUrl: 'https://api.qrserver.com/v1/create-qr-code/',
  },

  devtools: { enabled: true },

  css: ['~/assets/css/main.css'],

  modules: [
    '@pinia/nuxt',
    '@nuxt/eslint'
  ],

  typescript: {
    strict: true,
    typeCheck: true
  },

  app: {
    head: {
      htmlAttrs: { lang: 'pt-BR' },
      title: 'QR Code Studio',
      meta: [
        { charset: 'utf-8' },
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
        { name: 'description', content: 'Gere e personalize QR Codes' }
      ]
    }
  },
})
