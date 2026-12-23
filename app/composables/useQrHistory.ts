import { validateQrOptions, type QrCodeOptions } from '#shared/utils/qrcode'

export interface QrHistoryItem {
  id: string
  options: QrCodeOptions
  createdAt: string 
}

const STORAGE_KEY = 'qr-history'
const MAX_ITEMS = 10

function parseHistory(raw: string | null): QrHistoryItem[] {
  if (!raw) return []
  let parsed: unknown
  try {
    parsed = JSON.parse(raw)
  } catch {
    return []
  }
  if (!Array.isArray(parsed)) return []

  const items: QrHistoryItem[] = []
  for (const entry of parsed as unknown[]) {
    if (typeof entry !== 'object' || entry === null) continue
    const { id, options, createdAt } = entry as Record<string, unknown>
    if (typeof id !== 'string' || typeof createdAt !== 'string') continue
    if (typeof options !== 'object' || options === null) continue
    const result = validateQrOptions(options as Record<string, unknown>)
    if (result.ok) items.push({ id, createdAt, options: result.options })
  }
  return items.slice(0, MAX_ITEMS)
}

export function sameOptions(a: QrCodeOptions, b: QrCodeOptions): boolean {
  return JSON.stringify(a) === JSON.stringify(b)
}

export function useQrHistory() {
  const items = useState<QrHistoryItem[]>('qr-history', () => [])

  function save(): boolean {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items.value))
      return true
    } catch {
      return false
    }
  }

  onMounted(() => {
    items.value = parseHistory(localStorage.getItem(STORAGE_KEY))
  })

  function add(options: QrCodeOptions): boolean {
    const others = items.value.filter((item) => !sameOptions(item.options, options))
    const item: QrHistoryItem = {
      id: crypto.randomUUID(),
      options: { ...options },
      createdAt: new Date().toISOString(),
    }
    items.value = [item, ...others].slice(0, MAX_ITEMS)
    return save()
  }

  function remove(id: string): boolean {
    items.value = items.value.filter((item) => item.id !== id)
    return save()
  }

  function clear(): boolean {
    items.value = []
    return save()
  }

  return { items: readonly(items), add, remove, clear }
}