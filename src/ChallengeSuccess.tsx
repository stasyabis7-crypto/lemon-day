import { useEffect, useState } from 'react'
import { m as motion, useReducedMotion } from 'motion/react'
import { downloadImage, imageShareData, shareImage, sharesImageOnly } from './sharing'
import { renderLemonReward } from './postcardImage'
import { moodPhrase } from './lemonMoods'
import type { LemonMood } from './lemonMoods'
import { useBottomSheet } from './useBottomSheet'
import LemonConfetti from './LemonConfetti'
import './ChallengeSuccess.css'

export default function ChallengeSuccess({ mood, onClose, onShared }: { mood: LemonMood; onClose: () => void; onShared: () => void }) {
  const { dialogRef, closing, opened, requestClose, grabProps, panelStyle } = useBottomSheet(onClose)
  const [status, setStatus] = useState('')
  const [fallback, setFallback] = useState('')
  const [busy, setBusy] = useState(false)
  const [file, setFile] = useState<File | null>(null)
  const [imageReady, setImageReady] = useState(false)
  const reduce = useReducedMotion()
  const imageOnly = sharesImageOnly()
  useEffect(() => {
    let cancelled = false
    const timer = window.setTimeout(() => {
      renderLemonReward(mood).then(image => { if (!cancelled) setFile(image) }).catch(() => {
        if (!cancelled) setStatus('Could not prepare your mood image. Please close and reopen it to try again')
      })
    }, 760)
    return () => { cancelled = true; window.clearTimeout(timer) }
  }, [mood])
  const share = async () => {
    if (!file || busy) return
    setBusy(true); setStatus(''); setFallback('')
    try {
      const result = await shareImage(file, 'lemon', mood)
      if (result === 'shared' || result === 'shared-image-and-copied' || result === 'shared-image') onShared()
      if (result === 'shared') setStatus('Your mood image is on its way!')
      if (result === 'shared-image-and-copied') setStatus('Your mood image was shared. Paste the copied message and link as a caption')
      if (result === 'shared-image') {
        const data = imageShareData(file, 'lemon', mood)
        setStatus('Your mood image was shared. Copy this message and link to send with it')
        setFallback(`${data.text}\n${data.url}`)
      }
      if (result === 'saved-and-copied') setStatus('Your mood image is saved. The message and link are copied — send them together')
      if (result === 'saved') {
        const data = imageShareData(file, 'lemon', mood)
        setStatus('Your mood image is saved. Copy this message and link to send with it')
        setFallback(`${data.text}\n${data.url}`)
      }
    } catch { setStatus('Could not share your mood. Please try again') }
    finally { setBusy(false) }
  }
  return <dialog ref={dialogRef} className="success-dialog" aria-labelledby="success-title" aria-describedby="success-message" data-sheet-open={opened && !closing} data-closing={closing} onCancel={event => { event.preventDefault(); requestClose() }} onClick={event => { if (event.target === event.currentTarget) requestClose() }}>
    {opened && !reduce && <LemonConfetti />}
    <div className="success-card" style={panelStyle}>
      <div className="success-grab" {...grabProps}>
        <span className="success-handle" aria-hidden="true" />
        <button className="success-close" type="button" aria-label="Close celebration" autoFocus onClick={requestClose}><svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg></button>
      </div>
      <p className="success-kicker">Your lemon mood</p>
      <motion.img className="success-lemon" src={mood.image} width="1254" height="1254" alt={mood.alt} decoding="async" onLoad={() => setImageReady(true)} initial={false} animate={{ opacity: imageReady ? 1 : 0, y: imageReady ? 0 : 12, scale: imageReady ? 1 : .98 }} transition={{ duration: reduce ? 0 : .45, ease: [.22, 1, .36, 1] }} />
      <h2 id="success-title">Today you’re {moodPhrase(mood)}</h2>
      <p id="success-message">{mood.description}<span className="success-share-prompt">Share your mood and brighten someone’s day</span></p>
      <button className="success-share" type="button" disabled={!file || busy || closing} onClick={share}>{file ? imageOnly ? 'Share image & copy link' : 'Share my mood' : 'Preparing your mood…'}</button>
      <button className="success-download" type="button" disabled={!file || closing} onClick={() => { if (file) { downloadImage(file); setStatus('Your mood image is saved as a PNG') } }}>Download PNG</button>
      <p className="success-status" role="status">{status}</p>
      {fallback && <textarea className="share-fallback" aria-label="Message and link to copy" readOnly value={fallback} onFocus={event => event.target.select()} />}
    </div>
  </dialog>
}
