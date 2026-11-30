import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import lemonDate from './assets/figma-hero/lemon-date.webp'
import lemonFace from './assets/figma-hero/lemon-face.webp'
import lemonTop from './assets/figma-hero/lemon-top.webp'
import straw from './assets/figma-hero/straw.svg'
import curve from './assets/figma-hero/hero-curve.svg'
import { getHeroMotion, textReveal } from './heroMotion'
import './MobileHero.css'

export default function MobileHero() {
  const heroRef = useRef<HTMLElement>(null)
  const [isMobile, setIsMobile] = useState(() => window.matchMedia('(max-width: 767px)').matches)
  const [scale, setScale] = useState(1)
  const [ready, setReady] = useState(false)
  const [buttonReady, setButtonReady] = useState(false)
  const reduceMotion = useReducedMotion() === true

  useEffect(() => {
    const query = window.matchMedia('(max-width: 767px)')
    const change = () => setIsMobile(query.matches)
    query.addEventListener('change', change)
    return () => query.removeEventListener('change', change)
  }, [])

  useLayoutEffect(() => {
    const hero = heroRef.current
    if (!hero) return
    const observer = new ResizeObserver(([entry]) => {
      if (entry.contentRect.width > 0) setScale(entry.contentRect.width / 390)
    })
    observer.observe(hero)
    return () => observer.disconnect()
  }, [isMobile])

  useEffect(() => {
    if (!isMobile) return
    let cancelled = false
    const images = Array.from(heroRef.current?.querySelectorAll('img') ?? [])
    const assets = images.map(image => image.decode())
    assets.push(
      document.fonts.load('96px "Palette Mosaic"').then(() => undefined),
      document.fonts.load('20px "Onest"').then(() => undefined),
      document.fonts.load('700 20px "Onest"').then(() => undefined),
    )
    Promise.allSettled(assets).then(() => { if (!cancelled) setReady(true) })
    return () => { cancelled = true }
  }, [isMobile])

  useEffect(() => {
    if (!ready) return
    if (reduceMotion) { setButtonReady(true); return }
    const timer = window.setTimeout(() => setButtonReady(true), 2700)
    return () => window.clearTimeout(timer)
  }, [ready, reduceMotion])

  const animated = (id: Parameters<typeof getHeroMotion>[0]) => getHeroMotion(id, ready, reduceMotion)

  if (!isMobile) return null

  return (
    <section ref={heroRef} className="mobile-hero" aria-labelledby="mobile-hero-title">
      <div className="mobile-hero-scene" style={{ transform: `scale(${scale})` }}>
        <div className="mobile-hero-blue" data-node-id="0:5">
          <motion.div className="mobile-hero-straw" data-node-id="0:6" aria-hidden="true" {...animated('straw')}>
            <img src={straw} width="49.7562" height="42.0585" alt="" />
          </motion.div>

          <h1 className="mobile-hero-title" id="mobile-hero-title" aria-label="LEMON DAY">
            {(['DAY', 'LEMON'] as const).map(word => (
              <span className={`mobile-hero-word mobile-hero-word-${word.toLowerCase()}`} data-node-id={word === 'LEMON' ? '0:10' : '0:7'} aria-hidden="true" key={word}>
                {Array.from(word).map((letter, index) => (
                  <motion.span className="mobile-hero-letter" key={`${word}-${index}`} {...textReveal(word, index, ready, reduceMotion)}>{letter}</motion.span>
                ))}
              </span>
            ))}
          </h1>

          <motion.div className="mobile-hero-lemon-date" data-node-id="0:8" aria-hidden="true" {...animated('lemonDate')}>
            <img src={lemonDate} width="1448" height="1086" alt="" fetchPriority="high" />
          </motion.div>

          <div className="mobile-hero-rotated mobile-hero-lemon-face" data-node-id="0:9" aria-hidden="true">
            <div className="mobile-hero-image-base">
              <motion.div className="mobile-hero-image-motion" {...animated('lemonFace')}>
                <img src={lemonFace} width="1448" height="1086" alt="" fetchPriority="high" />
              </motion.div>
            </div>
          </div>

          <div className="mobile-hero-caption-position">
            <motion.p className="mobile-hero-caption" data-node-id="0:11" {...animated('caption')}>
              <span>A little zest.</span><span>A lot of joy.</span>
            </motion.p>
          </div>

          <div className="mobile-hero-rotated mobile-hero-lemon-top" data-node-id="0:12" aria-hidden="true">
            <div className="mobile-hero-image-base">
              <motion.div className="mobile-hero-image-motion" {...animated('lemonTop')}>
                <img src={lemonTop} width="1448" height="1086" alt="" fetchPriority="high" />
              </motion.div>
            </div>
          </div>

          <time className="mobile-hero-sr-only" dateTime="2026-11-30">30th of November</time>
          <motion.a className="mobile-hero-cta" href="#choose" data-node-id="0:13" tabIndex={buttonReady ? 0 : -1} {...animated('button')}>
            Find your little sunshine
          </motion.a>

          <div className="mobile-hero-rotated mobile-hero-final-leaf" data-node-id="0:15" aria-hidden="true">
            <div className="mobile-hero-image-base">
              <motion.div className="mobile-hero-image-motion" {...animated('leaf')}>
                <img src={lemonDate} width="1448" height="1086" alt="" />
              </motion.div>
            </div>
          </div>
        </div>
        <img className="mobile-hero-curve" data-node-id="0:16" src={curve} width="133" height="133" alt="" aria-hidden="true" />
      </div>
    </section>
  )
}
