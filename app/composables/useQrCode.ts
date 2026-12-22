import { QR_DEFAULTS, validateQrOptions, type QrCodeOptions } from '#shared/utils/qrcode'
import { fetchQrCode, QrCodeError } from '../services/qrcode.services'

export function useQrCode() {
  const history = useQrHistory()

  const options = reactive<QrCodeOptions>({ data: '', ...QR_DEFAULTS })
  const imageUrl = ref<string | null>(null)
  const shownOptions = ref<QrCodeOptions | null>(null) 
  const errors = ref<string[]>([])
  const loading = ref(false)

  function clearImage() {
    if (imageUrl.value) URL.revokeObjectURL(imageUrl.value)
    imageUrl.value = null
    shownOptions.value = null
  }

  async function show(target: QrCodeOptions): Promise<boolean> {
    errors.value = []
    const result = validateQrOptions({ ...target })
    if (!result.ok) {
      errors.value = result.errors
      return false
    }
    loading.value = true
    try {
      const blob = await fetchQrCode(result.options)
      clearImage()
      imageUrl.value = URL.createObjectURL(blob)
      shownOptions.value = result.options
      return true
    } catch (error) {
      errors.value = error instanceof QrCodeError ? error.messages : ['Erro inesperado.']
      return false
    } finally {
      loading.value = false
    }
  }

  async function generate() {
    const ok = await show(options)
    if (ok && shownOptions.value) history.add(shownOptions.value)
  }

  function loadIntoForm(target: QrCodeOptions) {
    Object.assign(options, target)
    errors.value = []
  }

  onBeforeUnmount(clearImage)

  return { options, imageUrl, shownOptions, errors, loading, generate, show, loadIntoForm, history }
}