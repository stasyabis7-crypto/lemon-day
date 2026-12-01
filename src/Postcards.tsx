import { useEffect, useRef } from 'react'
import { m as motion, useReducedMotion } from 'motion/react'
import { useBlockReveal } from './blockMotion'
import { postcardDesigns, postcardMessages, postcardText } from './postcardData'
import type { PostcardDraft } from './postcardData'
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
        <div className="postcard-designs">{postcardDesigns.map((design, index) => <motion.label className="postcard-design" data-selected={draft.template === index} key={design.src} whileTap={reduce ? undefined : { scale: .94, rotate: -8 }} transition={{ duration: .2, ease: 'easeOut' }}>
          <input type="radio" name="postcard-design" checked={draft.template === index} onChange={() => onChange({ ...draft, template: index })} aria-label={design.label} />
          <img src={design.thumbnail} alt="" width="98" height="147" loading="lazy" draggable={false} />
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
