export const QR_TEMPLATES = ['text', 'url', 'wifi', 'contact'] as const
export type QrTemplate = (typeof QR_TEMPLATES)[number]

export const WIFI_SECURITY = ['WPA', 'WEP', 'nopass'] as const
export type WifiSecurity = (typeof WIFI_SECURITY)[number]

export interface WifiContent {
  ssid: string
  password: string
  security: WifiSecurity
}

export interface ContactContent {
  name: string
  phone: string
  email: string
}

export interface QrContent {
  template: QrTemplate
  text: string
  url: string
  wifi: WifiContent
  contact: ContactContent
}

export type ContentResult =
  | { ok: true; data: string }
  | { ok: false; errors: string[] }

const WPA_PASSWORD_MIN = 8

export function createEmptyContent(): QrContent {
  return {
    template: 'text',
    text: '',
    url: '',
    wifi: { ssid: '', password: '', security: 'WPA' },
    contact: { name: '', phone: '', email: '' },
  }
}

function escapeWith(pattern: RegExp, value: string): string {
  return value.replace(pattern, '\\$&')
}

function unescape(value: string): string {
  return value.replace(/\\(.)/g, '$1')
}

function normalizeUrl(value: string): string {
  const url = value.trim()
  return url === '' || /^https?:\/\//i.test(url) ? url : `https://${url}`
}

function isValidUrl(value: string): boolean {
  return !/\s/.test(value) && URL.canParse(value) && new URL(value).hostname.includes('.')
}

function wifiToText({ ssid, password, security }: WifiContent): string {
  const special = /[\\;,:"]/g
  const passwordField = security === 'nopass' ? '' : `P:${escapeWith(special, password)};`
  return `WIFI:T:${security};S:${escapeWith(special, ssid)};${passwordField};`
}

function contactToVCard({ name, phone, email }: ContactContent): string {
  const special = /[\\;,]/g
  const safeName = escapeWith(special, name.trim())
  const lines = ['BEGIN:VCARD', 'VERSION:3.0', `N:;${safeName};;;`, `FN:${safeName}`]
  if (phone.trim()) lines.push(`TEL:${escapeWith(special, phone.trim())}`)
  if (email.trim()) lines.push(`EMAIL:${escapeWith(special, email.trim())}`)
  return [...lines, 'END:VCARD'].join('\r\n')
}

function vCardToContact(data: string): ContactContent {
  const field = (name: string) => unescape(data.match(new RegExp(`^${name}:(.*)$`, 'm'))?.[1]?.trim() ?? '')
  return { name: field('FN'), phone: field('TEL'), email: field('EMAIL') }
}

function validateWifi({ ssid, password, security }: WifiContent): string[] {
  const errors: string[] = []
  if (!ssid.trim()) errors.push('Informe o nome da rede Wi-Fi.')
  if (security === 'WPA' && password.length < WPA_PASSWORD_MIN)
    errors.push(`A senha de uma rede WPA tem no mínimo ${WPA_PASSWORD_MIN} caracteres.`)
  if (security === 'WEP' && !password) errors.push('Informe a senha da rede Wi-Fi.')
  return errors
}

function validateContact({ name, phone, email }: ContactContent): string[] {
  const errors: string[] = []
  if (!name.trim()) errors.push('Informe o nome do contato.')
  if (!phone.trim() && !email.trim()) errors.push('Informe um telefone ou um e-mail.')
  if (phone.trim() && !/^\+?[\d\s().-]{8,}$/.test(phone.trim())) errors.push('Telefone inválido. Ex.: (31) 99999-9999.')
  if (email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) errors.push('E-mail inválido. Ex.: nome@exemplo.com.')
  return errors
}

export function buildContent(content: QrContent): ContentResult {
  let errors: string[] = []
  let data = ''

  switch (content.template) {
    case 'text':
      data = content.text
      break
    case 'url':
      data = normalizeUrl(content.url)
      if (!isValidUrl(data)) errors = ['Informe um endereço válido. Ex.: https://exemplo.com.br.']
      break
    case 'wifi':
      errors = validateWifi(content.wifi)
      data = wifiToText(content.wifi)
      break
    case 'contact':
      errors = validateContact(content.contact)
      data = contactToVCard(content.contact)
      break
  }

  return errors.length ? { ok: false, errors } : { ok: true, data }
}

export function parseContent(data: string): QrContent {
  const content = createEmptyContent()

  const contact = vCardToContact(data)
  if (contactToVCard(contact) === data) return { ...content, template: 'contact', contact }
  if (/^https?:\/\//i.test(data) && isValidUrl(data)) return { ...content, template: 'url', url: data }
  return { ...content, text: data }
}

export function isWifiContent(data: string): boolean {
  return /^WIFI:/i.test(data)
}

// Texto curto para mostrar na tela, sem expor a senha do Wi-Fi.
export function describeContent(data: string): string {
  if (isWifiContent(data)) {
    const ssid = data.match(/[:;]S:((?:\\.|[^;\\])*)/i)?.[1] ?? ''
    return `Wi-Fi: ${unescape(ssid)}`
  }
  if (data.startsWith('BEGIN:VCARD')) return `Contato: ${vCardToContact(data).name}`
  return data
}
