import { QR_DEFAULTS, validateQrOptions, type QrCodeOptions } from '#shared/utils/qrcode'
import { fetchQrCode, QrCodeError } from '../services/qrcode.services'

export function useQrCode() {
  const history = useQrHistory()

  const options = reactive<QrCodeOptions>({ data: '', ...QR_DEFAULTS })
  const imageUrl = ref<string | null>(null)
  const shownOptions = ref<QrCodeOptions | null>(null) 
  const errors = ref<string[]>([])
  const loading = ref(false)
  const notice = ref('')
  let noticeTimer: ReturnType<typeof setTimeout> | undefined

  function notify(message: string) {
    notice.value = message
    clearTimeout(noticeTimer)
    noticeTimer = setTimeout(() => { notice.value = '' }, 4000)
  }

  function clearImage() {
    if (imageUrl.value) URL.revokeObjectURL(imageUrl.value)
    imageUrl.value = null
    shownOptions.value = null
  }

  async function show(target: QrCodeOptions): Promise<boolean> {
    if (loading.value) return false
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
    if (!ok || !shownOptions.value) return
    const saved = history.add(shownOptions.value)
    notify(saved ? 'QR Code gerado e salvo no histórico.' : 'QR Code gerado, mas não foi possível salvar o histórico.')
  }

  async function showFromHistory(target: QrCodeOptions) {
    if (!await show(target)) return
    Object.assign(options, target)
    notify('QR Code e configurações carregados do histórico.')
  }

  function loadIntoForm(target: QrCodeOptions) {
    Object.assign(options, target)
    errors.value = []
    notify('Configurações carregadas no formulário.')
  }

  function removeFromHistory(id: string) {
    const saved = history.remove(id)
    notify(saved ? 'QR Code excluído do histórico.' : 'QR Code excluído, mas não foi possível salvar o histórico.')
  }

  onBeforeUnmount(() => {
    clearTimeout(noticeTimer)
    clearImage()
  })

  return { options, imageUrl, shownOptions, errors, loading, notice, generate, showFromHistory, loadIntoForm, removeFromHistory, history }
}