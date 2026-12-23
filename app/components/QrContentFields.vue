<script setup lang="ts">
import { QR_LIMITS } from '#shared/utils/qrcode'
import { QR_TEMPLATES, WIFI_SECURITY, type QrContent, type QrTemplate, type WifiSecurity } from '#shared/utils/templates'

const content = defineModel<QrContent>({ required: true })

const templateLabels: Record<QrTemplate, string> = {
  text: 'Texto livre',
  url: 'URL',
  wifi: 'Wi-Fi',
  contact: 'Contato',
}
const securityLabels: Record<WifiSecurity, string> = {
  WPA: 'WPA/WPA2/WPA3',
  WEP: 'WEP',
  nopass: 'Sem senha',
}
</script>

<template>
  <div class="content-fields">
    <fieldset>
      <legend>Tipo de conteúdo</legend>
      <label v-for="template in QR_TEMPLATES" :key="template" class="option">
        <input v-model="content.template" type="radio" name="template" :value="template">
        <span>{{ templateLabels[template] }}</span>
      </label>
    </fieldset>

    <div v-if="content.template === 'text'" class="field field--full">
      <label for="qr-data">Texto</label>
      <textarea id="qr-data" v-model="content.text" :maxlength="QR_LIMITS.dataMaxLength" rows="3" placeholder="Digite o texto do QR Code" />
      <small>{{ content.text.length }}/{{ QR_LIMITS.dataMaxLength }}</small>
    </div>

    <div v-else-if="content.template === 'url'" class="field field--full">
      <label for="qr-url">Endereço do site</label>
      <input id="qr-url" v-model="content.url" type="text" inputmode="url" autocapitalize="off" :maxlength="QR_LIMITS.dataMaxLength" placeholder="https://exemplo.com.br">
    </div>

    <template v-else-if="content.template === 'wifi'">
      <div class="field">
        <label for="qr-ssid">Nome da rede</label>
        <input id="qr-ssid" v-model="content.wifi.ssid" type="text" autocomplete="off" autocapitalize="off" placeholder="Minha rede">
      </div>
      <div class="field">
        <label for="qr-security">Segurança</label>
        <select id="qr-security" v-model="content.wifi.security">
          <option v-for="security in WIFI_SECURITY" :key="security" :value="security">{{ securityLabels[security] }}</option>
        </select>
      </div>
      <div v-if="content.wifi.security !== 'nopass'" class="field field--full">
        <label for="qr-password">Senha</label>
        <input id="qr-password" v-model="content.wifi.password" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Senha da rede">
      </div>
      <p>Os dados são enviados à goQR.me para gerar a imagem. Por segurança, QR Codes de Wi-Fi não ficam no histórico.</p>
    </template>

    <template v-else>
      <div class="field field--full">
        <label for="qr-name">Nome</label>
        <input id="qr-name" v-model="content.contact.name" type="text" autocomplete="off" placeholder="Maria Silva">
      </div>
      <div class="field">
        <label for="qr-phone">Telefone</label>
        <input id="qr-phone" v-model="content.contact.phone" type="tel" autocomplete="off" placeholder="(31) 99999-9999">
      </div>
      <div class="field">
        <label for="qr-email">E-mail</label>
        <input id="qr-email" v-model="content.contact.email" type="text" inputmode="email" autocomplete="off" autocapitalize="off" placeholder="maria@exemplo.com">
      </div>
      <p>Os dados são enviados à goQR.me para gerar a imagem.</p>
    </template>
  </div>
</template>

<style scoped>
.content-fields { display: grid; grid-template-columns: minmax(0, 1fr); gap: 18px 14px; grid-column: 1 / -1; }

fieldset { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; grid-column: 1 / -1; min-width: 0; margin: 0; padding: 0; border: 0; }
legend { margin-bottom: 6px; padding: 0; font-weight: 600; }

.option { position: relative; display: grid; cursor: pointer; }
.option input { position: absolute; inset: 0; margin: 0; opacity: 0; cursor: pointer; }
.option span { display: grid; place-items: center; min-height: 44px; border: 1.5px solid var(--color-field-border); border-radius: var(--radius-control); font-weight: 600; }
.option input:checked + span { border-color: var(--color-primary); background: var(--color-primary); color: var(--color-on-primary); }
.option input:focus-visible + span { outline: 3px solid var(--color-primary-hover); outline-offset: 2px; }

p { grid-column: 1 / -1; margin: 0; color: var(--color-text-muted); font-size: 0.875rem; }

@media (min-width: 600px) {
  .content-fields { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  fieldset { grid-template-columns: repeat(4, minmax(0, 1fr)); }
}
</style>
