import { useEffect, useState } from 'react'
import type { CSSProperties } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import lemon from './assets/figma-hero/lemon-face-holographic.webp'
import lemonDate from './assets/figma-hero/lemon-date-holographic.webp'
import lemonTop from './assets/figma-hero/lemon-top.webp'
import { imageShareData, shareImage } from './sharing'
import { renderLemonReward } from './postcardImage'
import { moodPhrase } from './lemonMoods'
import type { LemonMood } from './lemonMoods'
import { useBottomSheet } from './useBottomSheet'
import './ChallengeSuccess.css'

const launchers = [
  { x: -12, y: 28, direction: 1 },
  { x: 112, y: 28, direction: -1 },
  { x: -12, y: 68, direction: 1 },
  { x: 112, y: 68, direction: -1 },
  { x: 24, y: -14, direction: 1 },
  { x: 76, y: -14, direction: -1 },
]
const particleImages = [lemon, lemonDate, lemonTop]
const particles = Array.from({ length: 42 }, (_, index) => {
  const start = launchers[index % launchers.length]!
  const leaf = index % 3 !== 0
  const phase = index * 1.7
  const lift = start.y < 0 ? -12 : 90 + index % 4 * 28
  const travel = start.y < 0 ? 12 + index % 3 * 6 : 45 + index % 7 * 7
  const sway = leaf ? 4.5 : 2.5
  const wind = Math.sin(phase) * 8
  const frames = Array.from({ length: 33 }, (_, frame) => {
    const t = frame / 32
    return {
      x: `${start.x + start.direction * travel * (1 - (1 - t) ** 2) + Math.sin(t * Math.PI * 5 + phase) * sway * t + wind * t * t}vw`,
      y: `${start.y - lift * t + (118 - start.y + lift) * t * t}vh`,
      rotate: index * 29 + start.direction * (65 + index % 5 * 22) * t + Math.sin(t * Math.PI * 6 + phase) * (leaf ? 22 : 12),
    }
  })
  return {
    leaf,
    image: leaf ? lemonTop : particleImages[Math.floor(index / 3) % particleImages.length]!,
    size: leaf ? 22 + index % 5 * 5 : 30 + index % 4 * 8,
    duration: 3.8 + index % 5 * .22,
    delay: Math.floor(index / launchers.length) * .09,
    x: frames.map(frame => frame.x),
    y: frames.map(frame => frame.y),
    rotate: frames.map(frame => frame.rotate),
  }
})

export default function ChallengeSuccess({ mood, onClose, onShared }: { mood: LemonMood; onClose: () => void; onShared: () => void }) {
  const { dialogRef, closing, requestClose, grabProps, panelStyle } = useBottomSheet(onClose)
  const [status, setStatus] = useState('')
  const [fallback, setFallback] = useState('')
  const [busy, setBusy] = useState(false)
  const [file, setFile] = useState<File | null>(null)
  const reduce = useReducedMotion()
  useEffect(() => {
    let cancelled = false
    renderLemonReward(mood).then(image => { if (!cancelled) setFile(image) }).catch(() => {
      if (!cancelled) setStatus('Could not prepare your mood image. Please close and reopen it to try again')
    })
    return () => { cancelled = true }
  }, [mood])
  const share = async () => {
    if (!file || busy) return
    setBusy(true); setStatus(''); setFallback('')
    try {
      const result = await shareImage(file, 'lemon', mood)
      if (result === 'shared') { setStatus('Your mood is on its way!'); onShared() }
      if (result === 'saved-and-copied') setStatus('Your mood image is saved. The message and link are copied — send them together')
      if (result === 'saved') {
        const data = imageShareData(file, 'lemon', mood)
        setStatus('Your mood image is saved. Copy this message and link to send with it')
        setFallback(`${data.text}\n${data.url}`)
      }
    } catch { setStatus('Could not share your mood. Please try again') }
    finally { setBusy(false) }
  }
  return <dialog ref={dialogRef} className="success-dialog" aria-labelledby="success-title" aria-describedby="success-message" data-closing={closing} onCancel={event => { event.preventDefault(); requestClose() }} onClick={event => { if (event.target === event.currentTarget) requestClose() }}>
    {!reduce && <div className="celebration-burst" aria-hidden="true">{particles.map((particle, index) => <motion.div className={`celebration-particle${particle.leaf ? ' celebration-leaf' : ''}`} key={index} style={{ width: `clamp(20px, ${particle.size / 3.9}vw, ${particle.size * 1.2}px)` } as CSSProperties} initial={{ x: particle.x[0], y: particle.y[0], opacity: 0, scale: .5, rotate: particle.rotate[0] }} animate={{ x: particle.x, y: particle.y, rotate: particle.rotate, opacity: [0, 1, 1], scale: [.5, 1, .9] }} transition={{ duration: particle.duration, delay: particle.delay, ease: 'linear', opacity: { duration: .18, delay: particle.delay, times: [0, .8, 1] }, scale: { duration: particle.duration, delay: particle.delay, times: [0, .12, 1] } }}><img src={particle.image} alt="" /></motion.div>)}</div>}
    <div className="success-card" style={panelStyle}>
      <div className="success-grab" {...grabProps}>
        <span className="success-handle" aria-hidden="true" />
        <button className="success-close" type="button" aria-label="Close celebration" autoFocus onClick={requestClose}><svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg></button>
      </div>
      <p className="success-kicker">Your lemon mood</p>
      <motion.img className="success-lemon" src={mood.image} width="1254" height="1254" alt={mood.alt} initial={reduce ? false : { scale: 0, rotate: -15 }} animate={reduce ? { scale: 1 } : { scale: [0, 1.05, 1], rotate: [-15, 3, 0] }} transition={{ delay: .15, duration: .8, ease: 'easeOut' }} />
      <h2 id="success-title">Today you’re {moodPhrase(mood)}</h2>
      <p id="success-message">{mood.description}<span className="success-share-prompt">Share your mood and brighten someone’s day</span></p>
      <button className="success-share" type="button" disabled={!file || busy || closing} onClick={share}>{file ? 'Share my mood' : 'Preparing your mood…'}</button>
      <p className="success-status" role="status">{status}</p>
      {fallback && <textarea className="share-fallback" aria-label="Message and link to copy" readOnly value={fallback} onFocus={event => event.target.select()} />}
    </div>
  </dialog>
}
