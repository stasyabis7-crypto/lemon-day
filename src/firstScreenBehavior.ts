// Serialized into a small classic script after the static hero. It runs before
// the external React bundle, so scrolling during loading cannot resize the hero.
export function initializeFirstScreen() {
  const root = document.documentElement
  if (root.dataset.firstScreenReady) return
  root.dataset.firstScreenReady = 'true'
  root.dataset.input = 'pointer'
  document.addEventListener('pointerdown', () => { root.dataset.input = 'pointer' }, true)
  document.addEventListener('keydown', event => {
    if (event.key === 'Tab' || event.key.startsWith('Arrow') || event.key === 'Enter' || event.key === ' ') root.dataset.input = 'keyboard'
  }, true)

  const hero = document.querySelector<HTMLElement>('.mobile-hero')
  if (!hero) return
  let width = -1
  const lockHeight = () => {
    const nextWidth = root.clientWidth
    // Toolbar and keyboard changes can also dispatch resize. Only a new layout
    // width should change the original composition, including its cqh units.
    if (nextWidth === width) return
    width = nextWidth
    hero.style.removeProperty('--hero-height')
    const height = hero.getBoundingClientRect().height
    if (height > 0) {
      hero.style.setProperty('--hero-height', `${height}px`)
      root.style.setProperty('--hero-viewport-height', `${height}px`)
    }
  }
  lockHeight()
  window.addEventListener('resize', lockHeight)

  const button = document.querySelector<HTMLAnchorElement>('.mobile-hero-cta')
  if (!button) return
  let frame = 0
  const interrupts = ['wheel', 'touchstart', 'pointerdown', 'keydown', 'popstate'] as const
  const stopScroll = () => {
    window.cancelAnimationFrame(frame)
    frame = 0
    for (const event of interrupts) window.removeEventListener(event, stopScroll)
  }
  button.addEventListener('click', event => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    const destination = document.getElementById('choose')
    if (!destination) return
    event.preventDefault()
    stopScroll()
    const from = window.scrollY
    const margin = parseFloat(window.getComputedStyle(destination).scrollMarginTop) || 0
    const padding = parseFloat(window.getComputedStyle(root).scrollPaddingTop) || 0
    const limit = Math.max(0, root.scrollHeight - window.innerHeight)
    const to = Math.min(limit, Math.max(0, destination.getBoundingClientRect().top + from - margin - padding))
    if (window.location.hash !== '#choose') window.history.pushState(null, '', '#choose')
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || Math.abs(to - from) < 1) {
      window.scrollTo({ top: to, behavior: 'instant' })
      return
    }
    for (const event of interrupts) window.addEventListener(event, stopScroll, { passive: true })
    let start: number | undefined
    const tick = (now: number) => {
      start ??= now
      const progress = Math.min(1, (now - start) / 1150)
      // Quintic easing gives zero speed and acceleration at both ends.
      const eased = progress ** 3 * (progress * (progress * 6 - 15) + 10)
      window.scrollTo({ top: from + (to - from) * eased, behavior: 'instant' })
      if (progress < 1) frame = window.requestAnimationFrame(tick)
      else stopScroll()
    }
    frame = window.requestAnimationFrame(tick)
  })
}
