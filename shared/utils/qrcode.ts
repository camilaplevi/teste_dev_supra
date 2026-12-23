export const QR_FORMATS = ['png', 'gif', 'jpeg', 'svg'] as const
export const QR_ECC_LEVELS = ['L', 'M', 'Q', 'H'] as const

export type QrFormat = (typeof QR_FORMATS)[number]
export type QrEcc = (typeof QR_ECC_LEVELS)[number]

export interface QrCodeOptions {
  data: string
  size: number
  format: QrFormat
  color: string
  bgcolor: string
  ecc: QrEcc
  margin: number
}

export type QrStyle = Omit<QrCodeOptions, 'data'>

export const QR_DEFAULTS: QrStyle = {
  size: 300,
  format: 'png',
  color: '000000',
  bgcolor: 'ffffff',
  ecc: 'M',
  margin: 1,
}

export const QR_LIMITS = {
  dataMaxLength: 900,
  sizeMin: 10,
  sizeMax: 1000,
  marginMin: 0,
  marginMax: 50,
  contrastMin: 3,
} as const

export const QR_MAX_BYTES: Record<QrEcc, number> = { L: 2953, M: 2331, Q: 1663, H: 1273 }

export type ValidationResult =
  | { ok: true; options: QrCodeOptions }
  | { ok: false; errors: string[] }

function isQrFormat(value: string): value is QrFormat {
  return (QR_FORMATS as readonly string[]).includes(value)
}

function isQrEcc(value: string): value is QrEcc {
  return (QR_ECC_LEVELS as readonly string[]).includes(value)
}

function asText(value: unknown): string | undefined {
  if (typeof value === 'number') return String(value)
  if (typeof value === 'string' && value !== '') return value
  return undefined
}

function asInteger(value: unknown, fallback: number): number {
  const text = asText(value)
  if (text === undefined) return fallback
  return /^\d+$/.test(text) ? Number(text) : Number.NaN
}

function asHexColor(value: unknown, fallback: string): string | null {
  const text = asText(value)
  if (text === undefined) return fallback
  const hex = text.replace(/^#/, '').toLowerCase()
  return /^[0-9a-f]{6}$/.test(hex) ? hex : null
}

function luminance(hex: string): number {
  const channel = (start: number) => {
    const value = Number.parseInt(hex.slice(start, start + 2), 16) / 255
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4
  }
  return 0.2126 * channel(0) + 0.7152 * channel(2) + 0.0722 * channel(4)
}

export function contrastRatio(colorA: string, colorB: string): number {
   const a = luminance(colorA)
   const b = luminance(colorB)
   return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05)
}

function inRange(value: number, min: number, max: number): boolean {
  return Number.isInteger(value) && value >= min && value <= max
}

export function validateQrOptions(raw: Record<string, unknown>): ValidationResult {
  const errors: string[] = []

  const data = asText(raw.data)?.trim() ?? ''
  if (!data) errors.push('Informe o conteúdo do QR Code.')
  else if (data.length > QR_LIMITS.dataMaxLength)
    errors.push(`O conteúdo pode ter no máximo ${QR_LIMITS.dataMaxLength} caracteres.`)

  const size = asInteger(raw.size, QR_DEFAULTS.size)
  if (!inRange(size, QR_LIMITS.sizeMin, QR_LIMITS.sizeMax))
    errors.push(`O tamanho deve ser um inteiro entre ${QR_LIMITS.sizeMin} e ${QR_LIMITS.sizeMax}.`)

  const format = asText(raw.format)?.toLowerCase() ?? QR_DEFAULTS.format
  if (!isQrFormat(format)) errors.push(`Formato inválido. Use: ${QR_FORMATS.join(', ')}.`)

  const color = asHexColor(raw.color, QR_DEFAULTS.color)
  if (color === null) errors.push('Cor do QR Code inválida. Use hex, ex.: #000000.')

  const bgcolor = asHexColor(raw.bgcolor, QR_DEFAULTS.bgcolor)
  if (bgcolor === null) errors.push('Cor de fundo inválida. Use hex, ex.: #ffffff.')
  else if (color !== null && contrastRatio(color, bgcolor) < QR_LIMITS.contrastMin)
  errors.push('O contraste entre a cor do código e a do fundo é muito baixo. Escolha uma cor mais escura e outra mais clara.')

  const ecc = asText(raw.ecc)?.toUpperCase() ?? QR_DEFAULTS.ecc
  if (!isQrEcc(ecc)) errors.push(`Correção de erro inválida. Use: ${QR_ECC_LEVELS.join(', ')}.`)
  else if (new TextEncoder().encode(data).length > QR_MAX_BYTES[ecc])
    errors.push('O conteúdo não cabe com essa correção de erro. Reduza o texto ou escolha um nível menor.')

  const margin = asInteger(raw.margin, QR_DEFAULTS.margin)
  if (!inRange(margin, QR_LIMITS.marginMin, QR_LIMITS.marginMax))
    errors.push(`A margem deve ser um inteiro entre ${QR_LIMITS.marginMin} e ${QR_LIMITS.marginMax}.`)
  else if (inRange(size, QR_LIMITS.sizeMin, QR_LIMITS.sizeMax) && margin * 3 >= size) {
  const maxMargin = Math.ceil(size / 3) - 1
  const minSize = margin * 3 + 1
  errors.push(`Para o tamanho de ${size}px, a margem pode ser de no máximo ${maxMargin}px. Diminua a margem ou use um tamanho de pelo menos ${minSize}px.`)
}

  if (errors.length || !isQrFormat(format) || !isQrEcc(ecc) || color === null || bgcolor === null) {
    return { ok: false, errors }
  }
  return { ok: true, options: { data, size, format, color, bgcolor, ecc, margin } }
}

export function toQueryString(params: Record<string, string>): string {
  return Object.entries(params)
    .map(([key, value]) => `${key}=${encodeURIComponent(value)}`)
    .join('&')
}

export function buildQrApiUrl(baseUrl: string, o: QrCodeOptions): string {
  return `${baseUrl}?${toQueryString({
    data: o.data,
    size: `${o.size}x${o.size}`,
    format: o.format,
    color: o.color,
    bgcolor: o.bgcolor,
    ecc: o.ecc,
    margin: String(o.margin),
  })}`
}