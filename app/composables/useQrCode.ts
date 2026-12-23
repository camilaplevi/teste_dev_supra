import { QR_DEFAULTS, validateQrOptions, type QrCodeOptions, type QrStyle } from '#shared/utils/qrcode'
import { buildContent, createEmptyContent, isWifiContent, parseContent, type QrContent } from '#shared/utils/templates'
import { fetchQrCode, QrCodeError } from '../services/qrcode.services'

export function useQrCode() {
  const history = useQrHistory()

  const content = ref<QrContent>(createEmptyContent())
  const options = reactive<QrStyle>({ ...QR_DEFAULTS })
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
    if (loading.value) return
    const result = buildContent(content.value)
    if (!result.ok) {
      errors.value = result.errors
      return
    }
    const ok = await show({ ...options, data: result.data })
    if (!ok || !shownOptions.value) return
    if (isWifiContent(shownOptions.value.data)) {
      notify('QR Code gerado. Por segurança, ele não fica no histórico.')
      return
    }
    const saved = history.add(shownOptions.value)
    notify(saved ? 'QR Code gerado e salvo no histórico.' : 'QR Code gerado, mas não foi possível salvar o histórico.')
  }

  function fillForm({ data, ...style }: QrCodeOptions) {
    content.value = parseContent(data)
    Object.assign(options, style)
  }

  async function showFromHistory(target: QrCodeOptions) {
    if (!await show(target)) return
    fillForm(target)
    notify('QR Code e configurações carregados do histórico.')
  }

  function loadIntoForm(target: QrCodeOptions) {
    fillForm(target)
    errors.value = []
    notify('Configurações carregadas no formulário.')
  }

  function removeFromHistory(id: string) {
    const saved = history.remove(id)
    notify(saved ? 'QR Code excluído do histórico.' : 'QR Code excluído, mas não foi possível salvar o histórico.')
  }

  function clearHistory() {
    const saved = history.clear()
    notify(saved ? 'Histórico limpo.' : 'Histórico limpo, mas não foi possível salvar a alteração.')
  }

  onBeforeUnmount(() => {
    clearTimeout(noticeTimer)
    clearImage()
  })

  return { content, options, imageUrl, shownOptions, errors, loading, notice, generate, showFromHistory, loadIntoForm, removeFromHistory, clearHistory, history }
}