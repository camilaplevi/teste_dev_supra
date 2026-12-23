import { buildQrApiUrl, validateQrOptions } from '#shared/utils/qrcode'
import { isWifiContent } from '#shared/utils/templates'

export default defineEventHandler(async (event): Promise<Uint8Array> => {
  const result = validateQrOptions(getQuery(event))
  if (!result.ok) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Parâmetros inválidos',
      data: { errors: result.errors },
    })
  }

  const { qrApiBaseUrl } = useRuntimeConfig(event)
  const url = buildQrApiUrl(qrApiBaseUrl, result.options)

  let response: Response
  try {
    response = await fetch(url, { signal: AbortSignal.timeout(10_000) })
  } catch {
    throw createError({ statusCode: 504, statusMessage: 'A API de QR Code não respondeu.' })
  }

  if (!response.ok) {
    console.error(`[qrcode] goQR.me respondeu ${response.status}`)
    throw createError({ statusCode: 502, statusMessage: 'A API de QR Code retornou um erro.' })
  }

  const contentType = response.headers.get('content-type') ?? ''
  if (!contentType.startsWith('image/')) {
    throw createError({ statusCode: 502, statusMessage: 'A API de QR Code não retornou uma imagem.' })
  }

   let image: ArrayBuffer
  try {
    image = await response.arrayBuffer()
  } catch {
    throw createError({ statusCode: 502, statusMessage: 'A conexão com a API de QR Code foi interrompida.' })
  }

  setResponseHeader(event, 'content-type', contentType)
  // A URL contém a senha do Wi-Fi, então essa resposta não deve ficar em cache.
  setResponseHeader(event, 'cache-control', isWifiContent(result.options.data) ? 'no-store' : 'public, max-age=3600')
  return new Uint8Array(image)
})