import { useEffect, useRef, useState } from 'react'
import type { CSSProperties } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import lemon from './assets/figma-hero/lemon-face-holographic.webp'
import { imageShareData, shareImage } from './sharing'
import './ChallengeSuccess.css'

const particles = Array.from({ length: 24 }, (_, index) => {
  const angle = (index / 24) * Math.PI * 2
  return { x: Math.cos(angle) * (44 + index % 3 * 12), y: Math.sin(angle) * (42 + index % 4 * 9), rotate: (index % 2 ? -1 : 1) * (160 + index * 17), leaf: index % 3 === 0, size: 42 + index % 4 * 13, delay: index % 6 * .055 }
})

export default function ChallengeSuccess({ file, onClose, onShared }: { file: File | null; onClose: () => void; onShared: () => void }) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const [status, setStatus] = useState('')
  const [fallback, setFallback] = useState('')
  const [busy, setBusy] = useState(false)
  const reduce = useReducedMotion()
  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    const previous = document.activeElement instanceof HTMLElement ? document.activeElement : null
    const overflow = document.body.style.overflow
    const htmlOverflow = document.documentElement.style.overflow
    document.body.style.overflow = 'hidden'
    document.documentElement.style.overflow = 'hidden'
    dialog.showModal()
    return () => {
      if (dialog.open) dialog.close()
      document.body.style.overflow = overflow
      document.documentElement.style.overflow = htmlOverflow
      previous?.focus({ preventScroll: true })
    }
  }, [])
  const share = async () => {
    if (!file || busy) return
    setBusy(true); setStatus(''); setFallback('')
    try {
      const result = await shareImage(file, 'lemon')
      if (result === 'shared') { setStatus('A little lemon, a lot of joy. Shared!'); onShared() }
      if (result === 'saved-and-copied') setStatus('Your lemon is downloaded. The message and link are copied — send them together!')
      if (result === 'saved') {
        const data = imageShareData(file, 'lemon')
        setStatus('Your lemon is downloaded. Copy this message and link to send with it.')
        setFallback(`${data.text}\n${data.url}`)
      }
    } catch { setStatus('Could not share your lemon. Please try again.') }
    finally { setBusy(false) }
  }
  return <dialog ref={dialogRef} className="success-dialog" aria-labelledby="success-title" aria-describedby="success-message" onCancel={event => { event.preventDefault(); onClose() }} onClick={event => { if (event.target === event.currentTarget) onClose() }}>
    {!reduce && <div className="celebration-burst" aria-hidden="true">{particles.map((particle, index) => <motion.div className={`celebration-particle${particle.leaf ? ' celebration-leaf' : ''}`} key={index} style={{ width: particle.size, '--particle-size': `${particle.size}px` } as CSSProperties} initial={{ x: 0, y: 0, opacity: 0, scale: .35, rotate: 0 }} animate={{ x: ['0vw', `${particle.x * .7}vw`, `${particle.x}vw`], y: ['0vh', `${particle.y - 15}vh`, `${particle.y + 22}vh`], opacity: [0, 1, 1, 0], scale: [.35, 1, .8], rotate: [0, particle.rotate * .7, particle.rotate] }} transition={{ duration: 2.6 + index % 3 * .3, delay: particle.delay, ease: 'easeOut', opacity: { times: [0, .08, .72, 1] } }}><img src={lemon} alt="" /></motion.div>)}</div>}
    <motion.div className="success-card" initial={reduce ? false : { opacity: 0, y: 55, scale: .88, rotate: -4 }} animate={{ opacity: 1, y: 0, scale: 1, rotate: 0 }} transition={{ type: 'spring', stiffness: 220, damping: 22 }}>
      <button className="success-close" type="button" aria-label="Close celebration" autoFocus onClick={onClose}><svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg></button>
      <p className="success-kicker">A little lemon, just for you</p>
      <motion.img className="success-lemon" src={lemon} width="1448" height="1086" alt="Your Lemon Day reward: a lemon with a smiling holographic sticker and a green leaf" initial={reduce ? false : { scale: 0, rotate: -45 }} animate={reduce ? { scale: 1 } : { scale: [0, 1.1, 1], rotate: [-45, 8, 0] }} transition={{ delay: .15, duration: .8, ease: 'easeOut' }} />
      <h2 id="success-title">You’re amazing!</h2>
      <p id="success-message">Thank you for celebrating Lemon Day with me. You made today a little brighter!</p>
      <button className="success-share" type="button" disabled={!file || busy} onClick={share}>{file ? 'Share my lemon' : 'Preparing your lemon…'}</button>
      <p className="success-status" role="status">{status}</p>
      {fallback && <textarea className="share-fallback" aria-label="Message and link to copy" readOnly value={fallback} onFocus={event => event.target.select()} />}
    </motion.div>
  </dialog>
}
