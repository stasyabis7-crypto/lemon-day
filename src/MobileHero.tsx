import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import lemonDate from './assets/figma-hero/lemon-date-holographic.webp'
import lemonFace from './assets/figma-hero/lemon-face-holographic.webp'
import lemonLeaf from './assets/figma-hero/lemon-date.webp'
import lemonTop from './assets/figma-hero/lemon-top.webp'
import straw from './assets/figma-hero/straw.svg'
import { getHeroMotion, getStrawDropMotion, textReveal, HEADER_GLITCH_SEQUENCE, HEADER_GLITCH_INTERVAL_MS, HEADER_GLITCH_DURATION_MS } from './heroMotion'
import { HERO_LETTERS } from './heroLetters'
import './MobileHero.css'

export default function MobileHero() {
  const heroRef = useRef<HTMLElement>(null)
  const glitchStep = useRef(0)
  const [isMobile, setIsMobile] = useState(() => window.matchMedia('(max-width: 767px)').matches)
  const [unit, setUnit] = useState(() => Math.min(window.innerWidth / 390, window.innerHeight / 872))
  const [ready, setReady] = useState(false)
  const [buttonReady, setButtonReady] = useState(false)
  const [live, setLive] = useState(false)
  const [inView, setInView] = useState(true)
  const [glitch, setGlitch] = useState<{ letters: readonly string[]; version: number } | null>(null)
  const [strawReplay, setStrawReplay] = useState(0)
  const [strawDropping, setStrawDropping] = useState(false)
  const reduceMotion = useReducedMotion() === true

  useEffect(() => {
    const query = window.matchMedia('(max-width: 767px)')
    const change = () => {
      setIsMobile(query.matches)
      if (!query.matches) { setReady(false); setLive(false); setButtonReady(false); setGlitch(null); setStrawDropping(false) }
    }
    query.addEventListener('change', change)
    return () => query.removeEventListener('change', change)
  }, [])

  useLayoutEffect(() => {
    const hero = heroRef.current
    if (!hero) return
    const observer = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect
      if (width > 0 && height > 0) setUnit(Math.min(width / 390, height / 872))
    })
    observer.observe(hero)
    return () => observer.disconnect()
  }, [isMobile])

  useEffect(() => {
    const hero = heroRef.current
    if (!hero) return
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { threshold: .05 })
    observer.observe(hero)
    return () => observer.disconnect()
  }, [isMobile])

  useEffect(() => {
    if (!isMobile) return
    let cancelled = false
    const images = Array.from(heroRef.current?.querySelectorAll('img') ?? [])
    const assets = images.map(image => image.decode())
    assets.push(
      document.fonts.load('20px "Onest"').then(() => undefined),
      document.fonts.load('700 20px "Onest"').then(() => undefined),
    )
    Promise.allSettled(assets).then(() => { if (!cancelled) setReady(true) })
    return () => { cancelled = true }
  }, [isMobile])

  useEffect(() => {
    if (!ready) return
    if (reduceMotion) { setButtonReady(true); setLive(true); return }
    const buttonTimer = window.setTimeout(() => setButtonReady(true), 2700)
    const liveTimer = window.setTimeout(() => setLive(true), 4500)
    return () => { window.clearTimeout(buttonTimer); window.clearTimeout(liveTimer) }
  }, [ready, reduceMotion])

  useEffect(() => {
    if (!live || reduceMotion || !inView) { setGlitch(null); return }
    let pulseTimer = 0
    let resetTimer = 0
    const pulse = () => {
      if (document.visibilityState === 'visible') {
        const step = glitchStep.current++
        const letters = HEADER_GLITCH_SEQUENCE[step % HEADER_GLITCH_SEQUENCE.length]
        setGlitch({ letters, version: step + 1 })
        if (letters.includes('DAY-2')) { setStrawReplay(value => value + 1); setStrawDropping(true) }
        resetTimer = window.setTimeout(() => setGlitch(null), HEADER_GLITCH_DURATION_MS + 20)
      }
      pulseTimer = window.setTimeout(pulse, HEADER_GLITCH_INTERVAL_MS)
    }
    pulseTimer = window.setTimeout(pulse, 450)
    return () => { window.clearTimeout(pulseTimer); window.clearTimeout(resetTimer) }
  }, [live, reduceMotion, inView])

  const animated = (id: Parameters<typeof getHeroMotion>[0]) => getHeroMotion(id, ready, reduceMotion, unit, live)
  if (!isMobile) return null

  return (
    <section ref={heroRef} className="mobile-hero" aria-labelledby="mobile-hero-title" data-live={live && !reduceMotion} data-visible={inView}>
      <svg className="mobile-hero-backdrop" viewBox="0 0 390 872" preserveAspectRatio="none" aria-hidden="true">
        <path d="M0 0H390V634A105 105 0 0 1 285 739H133C61.1364 739 2.28239 796.1106 .122054 867.942L0 872V0Z" fill="#314cd9" />
      </svg>
      <div className="mobile-hero-blue" data-node-id="0:5">
        <div className="mobile-hero-straw-position" aria-hidden="true">
          <motion.div className="mobile-hero-straw" key={`straw-${strawReplay}`} data-node-id="0:6" {...(strawDropping ? getStrawDropMotion(unit, reduceMotion) : animated('straw'))} onAnimationComplete={() => { if (strawDropping) setStrawDropping(false) }}>
            <img src={straw} width="49.7562" height="42.0585" alt="" />
          </motion.div>
        </div>

        <h1 className="mobile-hero-title" id="mobile-hero-title" aria-label="LEMON DAY">
          {(['DAY', 'LEMON'] as const).map(word => (
            <span className={`mobile-hero-word mobile-hero-word-${word.toLowerCase()}`} data-node-id={word === 'LEMON' ? '0:10' : '0:7'} aria-hidden="true" key={word}>
              {HERO_LETTERS[word].map((letter, index) => {
                const id = `${word}-${index}`
                const flashing = glitch?.letters.includes(id)
                return (
                  <motion.span className="mobile-hero-letter" key={id} style={{ left: `${letter.left}%`, top: `${letter.top}%`, width: `${letter.width}%`, height: `${letter.height}%` }} {...textReveal(word, index, ready, reduceMotion, unit)}>
                    <span className="mobile-hero-glyph" key={flashing ? (glitch?.version ?? 0) : 0} data-glitch={flashing}>
                      <img src={letter.src} alt="" />
                    </span>
                  </motion.span>
                )
              })}
            </span>
          ))}
        </h1>

        <div className="mobile-hero-lemon-date" data-node-id="0:8" aria-hidden="true">
          <div className="mobile-hero-drift mobile-hero-drift-date">
            <motion.div className="mobile-hero-image-motion" {...animated('lemonDate')}>
              <img src={lemonDate} width="1448" height="1086" alt="" fetchPriority="high" />
            </motion.div>
          </div>
        </div>

        <div className="mobile-hero-rotated mobile-hero-lemon-face" data-node-id="0:9" aria-hidden="true">
          <div className="mobile-hero-image-base">
            <div className="mobile-hero-drift mobile-hero-drift-face">
              <motion.div className="mobile-hero-image-motion" {...animated('lemonFace')}>
                <img src={lemonFace} width="1448" height="1086" alt="" fetchPriority="high" />
              </motion.div>
            </div>
          </div>
        </div>

        <div className="mobile-hero-caption-position">
          <motion.p className="mobile-hero-caption" data-node-id="0:11" {...animated('caption')}>
            <span>A little zest.</span><span>A lot of joy.</span>
          </motion.p>
        </div>

        <div className="mobile-hero-rotated mobile-hero-lemon-top" data-node-id="0:12" aria-hidden="true">
          <div className="mobile-hero-image-base">
            <div className="mobile-hero-drift mobile-hero-drift-top">
              <motion.div className="mobile-hero-image-motion" {...animated('lemonTop')}>
                <img src={lemonTop} width="1448" height="1086" alt="" fetchPriority="high" />
              </motion.div>
            </div>
          </div>
        </div>

        <time className="mobile-hero-sr-only" dateTime="2026-11-30">30th of November</time>
        <motion.a className="mobile-hero-cta" href="#choose" data-node-id="0:13" tabIndex={buttonReady ? 0 : -1} {...animated('button')}>
          Find your little sunshine
        </motion.a>

        <div className="mobile-hero-rotated mobile-hero-final-leaf" data-node-id="0:15" aria-hidden="true">
          <div className="mobile-hero-image-base">
            <motion.div className="mobile-hero-image-motion" {...animated('leaf')}>
              <img src={lemonLeaf} width="1448" height="1086" alt="" />
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  )
}
