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
    if (height > 0) hero.style.setProperty('--hero-height', `${height}px`)
  }
  lockHeight()
  window.addEventListener('resize', lockHeight)
}
