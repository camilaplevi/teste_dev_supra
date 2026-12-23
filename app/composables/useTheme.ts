type Theme = 'light' | 'dark'

const ONE_YEAR_IN_SECONDS = 60 * 60 * 24 * 365

export function useTheme() {
  const saved = useCookie<string | null>('theme', { maxAge: ONE_YEAR_IN_SECONDS, sameSite: 'lax' })

  const theme = computed<Theme | undefined>(() =>
    saved.value === 'light' || saved.value === 'dark' ? saved.value : undefined)

  useHead({ htmlAttrs: { 'data-theme': theme } })

  function toggle() {
    const current = theme.value ?? (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')
    saved.value = current === 'dark' ? 'light' : 'dark'
  }

  return { toggle }
}
