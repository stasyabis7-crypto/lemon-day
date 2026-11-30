import { useEffect, useRef, useState } from 'react'
import { useBottomSheet } from './useBottomSheet'
import { motion, useReducedMotion } from 'motion/react'
import { useBlockReveal } from './blockMotion'
import { postcardDesigns, postcardMessages, postcardText, renderPostcard } from './postcardImage'
import type { PostcardDraft } from './postcardImage'
import { downloadImage, shareImage, imageShareData } from './sharing'
import postcardHeading from './assets/recipes/postcard-heading.svg?inline'
import './Postcards.css'

const messageLabels = ['A little sunshine,\njust for you 🌞', 'You bring colour\nto my grey days 🌈', postcardMessages[2]]

export function PostcardSection({ draft, onChange, onPreview }: { draft: PostcardDraft; onChange: (draft: PostcardDraft) => void; onPreview: () => void }) {
  const reveal = useBlockReveal()
  const reduce = useReducedMotion()
  const personalRef = useRef<HTMLTextAreaElement>(null)
  useEffect(() => {
    const field = personalRef.current
    if (!field) return
    const viewport = window.visualViewport
    let frame = 0
    const keepVisible = () => {
      frame = 0
      if (document.activeElement !== field) return
      const top = (viewport?.offsetTop ?? 0) + 16
      const bottom = (viewport?.offsetTop ?? 0) + (viewport?.height ?? window.innerHeight) - 16
      const bounds = field.getBoundingClientRect()
      const offset = bounds.height > bottom - top || bounds.top < top
        ? bounds.top - top
        : Math.max(0, bounds.bottom - bottom)
      if (Math.abs(offset) > 1) window.scrollBy({ top: offset, behavior: 'instant' })
    }
    const schedule = () => {
      window.cancelAnimationFrame(frame)
      frame = window.requestAnimationFrame(keepVisible)
    }
    field.addEventListener('focus', schedule)
    field.addEventListener('input', schedule)
    viewport?.addEventListener('resize', schedule)
    viewport?.addEventListener('scroll', schedule)
    window.addEventListener('resize', schedule)
    return () => {
      window.cancelAnimationFrame(frame)
      field.removeEventListener('focus', schedule)
      field.removeEventListener('input', schedule)
      viewport?.removeEventListener('resize', schedule)
      viewport?.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
    }
  }, [])
  return <section className="mobile-postcards" id="postcards" aria-labelledby="postcards-title">
    <div className="postcard-editor">
      <motion.h2 className="postcard-section-heading" id="postcards-title" {...reveal}><img src={postcardHeading} width="353" height="126" alt="Send a little sunshine" /></motion.h2>
      <motion.fieldset className="postcard-design-field" {...reveal}>
        <legend>Design</legend>
        <div className="postcard-designs">{postcardDesigns.map((design, index) => <motion.label className="postcard-design" key={design.src} whileTap={reduce ? undefined : { scale: .94, rotate: -8 }} transition={{ duration: .2, ease: 'easeOut' }}>
          <input type="radio" name="postcard-design" checked={draft.template === index} onChange={() => onChange({ ...draft, template: index })} aria-label={design.label} />
          <img src={design.src} alt="" width="98" height="147" loading="lazy" />
        </motion.label>)}</div>
      </motion.fieldset>
      <motion.fieldset className="postcard-message-field" {...reveal}>
        <legend>Message</legend>
        <div className="postcard-messages">{postcardMessages.map((message, index) => <label key={message}>
          <input type="radio" name="postcard-message" checked={!draft.personal.trim() && draft.message === message} onChange={() => onChange({ ...draft, message, personal: '' })} />
          <span>{messageLabels[index]}</span>
        </label>)}</div>
        <label className="postcard-personal"><span className="visually-hidden">Write your own postcard message</span><textarea ref={personalRef} maxLength={140} rows={4} value={draft.personal} onFocus={() => { if (draft.message) onChange({ ...draft, message: '' }) }} onChange={event => onChange({ ...draft, message: '', personal: event.target.value })} placeholder="Add a personal note..." /></label>
      </motion.fieldset>
      <motion.button className="postcard-preview-button" type="button" aria-haspopup="dialog" disabled={!postcardText(draft).trim()} onClick={onPreview} {...reveal} whileTap={{ scale: .97 }}>Preview</motion.button>
    </div>
  </section>
}

export function PostcardPreviewSheet({ draft, onBack, onShared }: { draft: PostcardDraft; onBack: () => void; onShared: () => void }) {
  const [file, setFile] = useState<File | null>(null)
  const [error, setError] = useState('')
  const [status, setStatus] = useState('')
  const [busy, setBusy] = useState(false)
  const [fallback, setFallback] = useState('')
  const [backgroundReady, setBackgroundReady] = useState(false)
  const [size, setSize] = useState(() => ({ width: window.innerWidth, height: window.innerHeight * .96 }))
  const panel = useRef<HTMLDivElement>(null)
  const { dialogRef, closing, opened, requestClose, grabProps, panelStyle } = useBottomSheet(onBack)
  useEffect(() => {
    const element = panel.current
    if (!element) return
    const observer = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect
      const padding = 48
      if (width > 0 && height > 0) setSize({ width: width + padding, height: element.clientHeight })
    })
    observer.observe(element)
    return () => observer.disconnect()
  }, [])
  useEffect(() => {
    let cancelled = false
    setFile(null); setError('')
    const timer = window.setTimeout(() => {
      renderPostcard(draft, size.width / size.height, size.width).then(image => { if (!cancelled) setFile(image) }).catch(() => { if (!cancelled) setError('Could not prepare your postcard. Please go back and try again.') })
    }, 760)
    return () => { cancelled = true; window.clearTimeout(timer) }
  }, [draft, size])
  const share = async () => {
    if (!file || busy) return
    setBusy(true); setStatus(''); setFallback('')
    try {
      const result = await shareImage(file, 'postcard')
      if (result === 'shared') { setStatus('A little sunshine, on its way!'); onShared() }
      if (result === 'saved-and-copied') setStatus('PNG downloaded. Your message and link are copied — paste them with the image.')
      if (result === 'saved') {
        const data = imageShareData(file, 'postcard')
        setStatus('PNG downloaded. Copy this message and link to send it with your image.')
        setFallback(`${data.text}\n${data.url}`)
      }
    } catch { setStatus('Could not share your postcard. You can still download the PNG.') }
    finally { setBusy(false) }
  }
  return <dialog ref={dialogRef} className="postcard-sheet" aria-labelledby="postcard-preview-title" data-design={draft.template} data-background-ready={backgroundReady} data-sheet-open={opened && !closing} data-closing={closing} onCancel={event => { event.preventDefault(); requestClose() }} onClick={event => { if (event.target === event.currentTarget) requestClose() }}>
    <div ref={panel} className="postcard-sheet-panel" style={panelStyle}>
    <div className="postcard-sheet-grab" {...grabProps}><span className="postcard-sheet-handle" aria-hidden="true" /><button className="postcard-sheet-close" type="button" onClick={requestClose} aria-label="Close postcard preview" autoFocus><svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg></button></div>
    <img className="postcard-page-background" src={postcardDesigns[draft.template].src} data-ready={backgroundReady} decoding="async" onLoad={() => setBackgroundReady(true)} alt="" />
    <div className="postcard-page-top"><h2 id="postcard-preview-title">Your little sunshine</h2></div>
    <div className="postcard-page-center"><div className="postcard-glass"><p>{postcardText(draft)}</p></div></div>
    <div className="postcard-page-bottom">
      <div className="postcard-page-status" role="status">{error || status || (!file ? 'Preparing your postcard…' : '')}</div>
      {fallback && <textarea className="share-fallback" aria-label="Message and link to copy" value={fallback} readOnly onFocus={event => event.target.select()} />}
      <div className="postcard-page-actions"><button type="button" disabled={!file || busy} onClick={share}>Share postcard</button><button type="button" disabled={!file} onClick={() => { if (file) { downloadImage(file); setStatus('Your sunshine is saved as a PNG.') } }}>Download PNG</button></div>
    </div>
    </div>
  </dialog>
}
