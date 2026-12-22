import { QR_DEFAULTS, validateQrOptions, type QrCodeOptions } from '../../shared/utils/qrcode'
import { fetchQrCode, QrCodeError } from '../services/qrcode.services'

export function useQrCode() {
  const options = reactive<QrCodeOptions>({ data: '', ...QR_DEFAULTS })
  const imageUrl = ref<string | null>(null)
  const errors = ref<string[]>([])
  const loading = ref(false)

  function clearImage() {
    if (imageUrl.value) URL.revokeObjectURL(imageUrl.value)
    imageUrl.value = null
  }

  async function generate() {
    errors.value = []
    const result = validateQrOptions({ ...options }) 
    if (!result.ok) {
      errors.value = result.errors
      return
    }
    loading.value = true
    try {
      const blob = await fetchQrCode(result.options)
      clearImage()
      imageUrl.value = URL.createObjectURL(blob)
    } catch (error) {
      errors.value = error instanceof QrCodeError ? error.messages : ['Erro inesperado.']
    } finally {
      loading.value = false
    }
  }

  onBeforeUnmount(clearImage)
  return { options, imageUrl, errors, loading, generate }
}
