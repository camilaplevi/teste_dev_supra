export function useCarousel(track: Readonly<Ref<HTMLElement | null>>) {
  const canGoBack = ref(false)
  const canGoForward = ref(false)
  let resizeObserver: ResizeObserver | undefined

  function update() {
    const element = track.value
    canGoBack.value = element !== null && element.scrollLeft > 1
    canGoForward.value = element !== null && element.scrollLeft + element.clientWidth < element.scrollWidth - 1
  }

  function move(direction: 1 | -1) {
    const element = track.value
    if (!element) return
    element.scrollBy({ left: direction * element.clientWidth })
  }

  function goToStart() {
    track.value?.scrollTo({ left: 0 })
  }

  watch(track, (element) => {
    resizeObserver?.disconnect()
    if (element) {
      resizeObserver = new ResizeObserver(update)
      resizeObserver.observe(element)
    }
    update()
  }, { flush: 'post' })

  onBeforeUnmount(() => resizeObserver?.disconnect())

  return {
    canGoBack: readonly(canGoBack),
    canGoForward: readonly(canGoForward),
    update,
    goBack: () => move(-1),
    goForward: () => move(1),
    goToStart,
  }
}
