import type { CSSProperties } from 'react'
import lemonDate from './assets/web/hero/lemon-date-holographic.webp'
import lemonFace from './assets/web/hero/lemon-face-holographic.webp'
import lemonLeaf from './assets/web/hero/lemon-date.webp'
import lemonTop from './assets/web/hero/lemon-top.webp'
import straw from './assets/figma-hero/straw.svg?inline'
import { HERO_LETTERS } from './heroLetters'
import './MobileHero.css'

export default function MobileHero() {
  return (
    <section className="mobile-hero" aria-labelledby="mobile-hero-title">
      <svg className="mobile-hero-backdrop" viewBox="0 0 390 872" preserveAspectRatio="none" aria-hidden="true">
        <path d="M0 0H390V634A105 105 0 0 1 285 739H133C61.1364 739 2.28239 796.1106 .122054 867.942L0 872V0Z" fill="#314cd9" />
      </svg>
      <div className="mobile-hero-blue" data-node-id="0:5">
        <div className="mobile-hero-straw-position" aria-hidden="true">
          <div className="mobile-hero-straw" data-node-id="0:6">
            <img src={straw} width="49.7562" height="42.0585" alt="" />
          </div>
        </div>

        <h1 className="mobile-hero-title" id="mobile-hero-title" aria-label="LEMON DAY">
          {(['DAY', 'LEMON'] as const).map(word => (
            <span className={`mobile-hero-word mobile-hero-word-${word.toLowerCase()}`} data-node-id={word === 'LEMON' ? '0:10' : '0:7'} aria-hidden="true" key={word}>
              {HERO_LETTERS[word].map((letter, index) => {
                const id = `${word}-${index}`
                return (
                  <span className="mobile-hero-letter" key={id} style={{ left: `${letter.left}%`, top: `${letter.top}%`, width: `${letter.width}%`, height: `${letter.height}%`, '--letter-delay': `${.17 + Math.abs(index - (word.length - 1) / 2) * (word === 'LEMON' ? .113585 : .129231)}s` } as CSSProperties}>
                    <img className="mobile-hero-glyph" src={letter.src} alt="" />
                  </span>
                )
              })}
            </span>
          ))}
        </h1>

        <div className="mobile-hero-lemon-date" data-node-id="0:8" aria-hidden="true">
          <div className="mobile-hero-drift mobile-hero-drift-date">
            <div className="mobile-hero-image-motion">
              <img src={lemonDate} width="1448" height="1086" alt="" fetchPriority="high" />
            </div>
          </div>
        </div>

        <div className="mobile-hero-rotated mobile-hero-lemon-face" data-node-id="0:9" aria-hidden="true">
          <div className="mobile-hero-image-base">
            <div className="mobile-hero-drift mobile-hero-drift-face">
              <div className="mobile-hero-image-motion">
                <img src={lemonFace} width="1448" height="1086" alt="" fetchPriority="high" />
              </div>
            </div>
          </div>
        </div>

        <div className="mobile-hero-caption-position">
          <p className="mobile-hero-caption" data-node-id="0:11">
            <span>A little zest.</span><span>A lot of joy.</span>
          </p>
        </div>

        <div className="mobile-hero-rotated mobile-hero-lemon-top" data-node-id="0:12" aria-hidden="true">
          <div className="mobile-hero-image-base">
            <div className="mobile-hero-drift mobile-hero-drift-top">
              <div className="mobile-hero-image-motion">
                <img src={lemonTop} width="1448" height="1086" alt="" fetchPriority="high" />
              </div>
            </div>
          </div>
        </div>

        <time className="mobile-hero-sr-only" dateTime="2026-11-30">30th of November</time>
        <a className="mobile-hero-cta" href="#choose" data-node-id="0:13">
          Find your little sunshine
        </a>

        <div className="mobile-hero-rotated mobile-hero-final-leaf" data-node-id="0:15" aria-hidden="true">
          <div className="mobile-hero-image-base">
            <div className="mobile-hero-drift mobile-hero-drift-leaf">
              <div className="mobile-hero-image-motion">
                <img src={lemonLeaf} width="1448" height="1086" alt="" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
