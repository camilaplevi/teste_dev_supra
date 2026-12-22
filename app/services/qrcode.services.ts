import { toQueryString, type QrCodeOptions } from '#shared/utils/qrcode'

export class QrCodeError extends Error {
  constructor(public readonly messages: string[]) {
    super(messages.join(' '))
    this.name = 'QrCodeError'
  }
}

interface ApiErrorBody {
  statusMessage?: string
  data?: { errors?: string[] }
}

function isApiErrorBody(value: unknown): value is ApiErrorBody {
  return typeof value === 'object' && value !== null
}

export function buildQrCodeUrl(options: QrCodeOptions): string {
  return `/api/qrcode?${toQueryString({
    data: options.data,
    size: String(options.size),
    format: options.format,
    color: options.color,
    bgcolor: options.bgcolor,
    ecc: options.ecc,
    margin: String(options.margin),
  })}`
}

export async function fetchQrCode(options: QrCodeOptions): Promise<Blob> {
  let response: Response
  try {
    response = await fetch(buildQrCodeUrl(options))
  } catch {
    throw new QrCodeError(['Sem conexão. Verifique sua internet.'])
  }

  if (!response.ok) {
    const body: unknown = await response.json().catch(() => null)
    const messages = isApiErrorBody(body)
      ? body.data?.errors ?? [body.statusMessage ?? 'Não foi possível gerar o QR Code.']
      : ['Não foi possível gerar o QR Code.']
    throw new QrCodeError(messages)
  }
  return response.blob()
}