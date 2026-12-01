import { useEffect, useRef, useState } from 'react'
import { useBottomSheet } from './useBottomSheet'
import { postcardDesigns, postcardText } from './postcardData'
import type { PostcardDraft } from './postcardData'
import { renderPostcard } from './postcardImage'
import { downloadImage, shareImage, imageShareData, sharesImageOnly } from './sharing'
import './Postcards.css'

export default function PostcardPreviewSheet({ draft, onBack, onShared }: { draft: PostcardDraft; onBack: () => void; onShared: () => void }) {
  const [file, setFile] = useState<File | null>(null)
  const [error, setError] = useState('')
  const [status, setStatus] = useState('')
  const [busy, setBusy] = useState(false)
  const [fallback, setFallback] = useState('')
  const [backgroundReady, setBackgroundReady] = useState(false)
  const [size, setSize] = useState(() => ({ width: window.innerWidth, height: window.innerHeight * .96 }))
  const panel = useRef<HTMLDivElement>(null)
  const imageOnly = sharesImageOnly()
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
      if (result === 'shared' || result === 'shared-image-and-copied' || result === 'shared-image') onShared()
      if (result === 'shared') setStatus('A little sunshine, on its way!')
      if (result === 'shared-image-and-copied') setStatus('Your postcard image was shared. Paste the copied message and link as a caption')
      if (result === 'shared-image') {
        const data = imageShareData(file, 'postcard')
        setStatus('Your postcard image was shared. Copy this message and link to send with it')
        setFallback(`${data.text}\n${data.url}`)
      }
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
      <div className="postcard-page-actions"><button type="button" disabled={!file || busy} onClick={share}>{imageOnly ? 'Share image & copy link' : 'Share postcard'}</button><button type="button" disabled={!file} onClick={() => { if (file) { downloadImage(file); setStatus('Your sunshine is saved as a PNG.') } }}>Download PNG</button></div>
    </div>
    </div>
  </dialog>
}
