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

export const QR_DEFAULTS: Omit<QrCodeOptions, 'data'> = {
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
}

export type ValidationResult =
  | { ok: true; options: QrCodeOptions }
  | { ok: false; errors: string[] }

type RawValue = string | number | null | undefined | (string | null)[]

function single(value: RawValue): string | undefined {
  if (Array.isArray(value)) return undefined
  if (value === null || value === undefined || value === '') return undefined
  return String(value)
}

function integer(value: string | undefined, fallback: number): number {
  if (value === undefined) return fallback
  return /^\d+$/.test(value) ? Number(value) : Number.NaN
}

function hexColor(value: string | undefined, fallback: string): string | null {
  if (value === undefined) return fallback
  const hex = value.replace(/^#/, '').toLowerCase()
  return /^[0-9a-f]{6}$/.test(hex) ? hex : null
}

export function validateQrOptions(raw: Record<string, RawValue>): ValidationResult {
  const errors: string[] = []

  const data = single(raw.data)?.trim() ?? ''
  if (!data) errors.push('Informe o conteúdo do QR Code.')
  else if (data.length > QR_LIMITS.dataMaxLength)
    errors.push(`O conteúdo pode ter no máximo ${QR_LIMITS.dataMaxLength} caracteres.`)

  const size = integer(single(raw.size), QR_DEFAULTS.size)
  if (!(size >= QR_LIMITS.sizeMin && size <= QR_LIMITS.sizeMax))
    errors.push(`O tamanho deve ser um inteiro entre ${QR_LIMITS.sizeMin} e ${QR_LIMITS.sizeMax}.`)

  const format = single(raw.format)?.toLowerCase() ?? QR_DEFAULTS.format
  if (!QR_FORMATS.includes(format as QrFormat))
    errors.push(`Formato inválido. Use: ${QR_FORMATS.join(', ')}.`)

  const color = hexColor(single(raw.color), QR_DEFAULTS.color)
  if (!color) errors.push('Cor do QR Code inválida. Use hex, ex.: #000000.')

  const bgcolor = hexColor(single(raw.bgcolor), QR_DEFAULTS.bgcolor)
  if (!bgcolor) errors.push('Cor de fundo inválida. Use hex, ex.: #ffffff.')
  else if (bgcolor === color) errors.push('A cor do QR Code e a do fundo precisam ser diferentes.')

  const ecc = single(raw.ecc)?.toUpperCase() ?? QR_DEFAULTS.ecc
  if (!QR_ECC_LEVELS.includes(ecc as QrEcc))
    errors.push(`Correção de erro inválida. Use: ${QR_ECC_LEVELS.join(', ')}.`)

  const margin = integer(single(raw.margin), QR_DEFAULTS.margin)
  if (!(margin >= QR_LIMITS.marginMin && margin <= QR_LIMITS.marginMax))
    errors.push(`A margem deve ser um inteiro entre ${QR_LIMITS.marginMin} e ${QR_LIMITS.marginMax}.`)

  if (errors.length) return { ok: false, errors }
  return {
    ok: true,
    options: { data, size, format: format as QrFormat, color: color!, bgcolor: bgcolor!, ecc: ecc as QrEcc, margin },
  }
}

export function buildQrApiUrl(baseUrl: string, o: QrCodeOptions): string {
  const params: Record<string, string> = {
    data: o.data,
    size: `${o.size}x${o.size}`,
    format: o.format,
    color: o.color,
    bgcolor: o.bgcolor,
    ecc: o.ecc,
    margin: String(o.margin),
  }
  const query = Object.entries(params)
    .map(([key, value]) => `${key}=${encodeURIComponent(value)}`)
    .join('&')
  return `${baseUrl}?${query}`
}
