// The first screen animates in CSS before JavaScript is available. Only pause
// its ambient motion here when it is offscreen or the tab is in the background.
export function observeHero() {
  const hero = document.querySelector<HTMLElement>('.mobile-hero')
  if (!hero) return
  let inView = true
  const update = () => { hero.dataset.visible = String(inView && document.visibilityState !== 'hidden') }
  const observer = new IntersectionObserver(([entry]) => { inView = entry.isIntersecting; update() }, { threshold: .05 })
  observer.observe(hero)
  document.addEventListener('visibilitychange', update)
  update()
}
