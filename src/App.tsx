import { useEffect, useRef, useState } from 'react'
import type { ChangeEvent, DragEvent, FormEvent } from 'react'
import './App.css'

type Category = 'Food & drinks' | 'Yellow moments' | 'Kind gestures'
type Story = {
  id: string
  authorName: string
  caption: string
  category: Category
  recipeId?: string
  imagePath: string
  imageBlob?: Blob
  createdAt: string
  status: 'demo' | 'local'
}

const recipes = [
  { id: 'tea', title: 'Lemon & Ginger Tea', time: '10 min', description: 'A warm, bright cup for slow afternoons.', ingredients: ['2 cups water', '1 inch fresh ginger, sliced', '1 lemon, sliced', 'Honey to taste'], steps: ['Bring water and ginger to a gentle boil.', 'Add lemon and simmer for 3 minutes.', 'Pour, sweeten to taste, and enjoy warm.'], emoji: '🍋', color: '#F6D649' },
  { id: 'pasta', title: 'Lemon Butter Pasta', time: '20 min', description: 'Silky lemon pasta with a little black pepper.', ingredients: ['200 g pasta', '2 lemons', '40 g butter', 'Parmesan and pepper'], steps: ['Cook pasta until al dente.', 'Melt butter and add lemon zest and juice.', 'Toss with pasta and pasta water.', 'Finish with parmesan and pepper.'], emoji: '🍝', color: '#BFD0A3' },
  { id: 'cups', title: 'No-Bake Lemon Yogurt Cups', time: '15 min', description: 'Creamy, tangy cups made for sharing.', ingredients: ['400 g Greek yogurt', '1 lemon', '2 tbsp honey', 'Crushed biscuits'], steps: ['Mix yogurt, honey, and lemon zest.', 'Layer biscuits and yogurt into cups.', 'Top with lemon zest and chill.'], emoji: '🥣', color: '#EAB6A1' },
]

const demoStories: Story[] = [
  { id: 'demo-1', authorName: 'Maya', caption: 'Tea by the window and nowhere else to rush.', category: 'Food & drinks', createdAt: '2026-11-30', status: 'demo', imagePath: '' },
  { id: 'demo-2', authorName: 'Sunshine friend', caption: 'Found a tiny patch of yellow on the walk home.', category: 'Yellow moments', createdAt: '2026-11-29', status: 'demo', imagePath: '' },
  { id: 'demo-3', authorName: 'Noah', caption: 'Left a lemon cake with my neighbour.', category: 'Kind gestures', createdAt: '2026-11-28', status: 'demo', imagePath: '' },
  { id: 'demo-4', authorName: 'Ana', caption: 'Sunday lemons, polished into a bright little still life.', category: 'Yellow moments', createdAt: '2026-11-27', status: 'demo', imagePath: '' },
  { id: 'demo-5', authorName: 'Sunshine friend', caption: 'The easiest lemon pasta for a grey evening.', category: 'Food & drinks', recipeId: 'pasta', createdAt: '2026-11-26', status: 'demo', imagePath: '' },
  { id: 'demo-6', authorName: 'Jules', caption: 'Three kind notes, slipped into three bags.', category: 'Kind gestures', createdAt: '2026-11-25', status: 'demo', imagePath: '' },
]

const categories: Array<'All' | Category> = ['All', 'Food & drinks', 'Yellow moments', 'Kind gestures']

function LemonMark({ size = 44 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <circle cx="32" cy="32" r="23" fill="#F6D649" stroke="#435B35" strokeWidth="3" />
      <path d="M32 9v46M9 32h46M16 16l32 32M48 16L16 48" stroke="#FFFDF5" strokeWidth="2" opacity=".8" />
      <path d="M34 12c2-7 9-9 15-7-1 7-7 11-15 7Z" fill="#435B35" />
    </svg>
  )
}

function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open('lemon-day', 1)
    request.onupgradeneeded = () => request.result.createObjectStore('stories', { keyPath: 'id' })
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error)
  })
}

async function getLocalStories(): Promise<Story[]> {
  const db = await openDB()
  return new Promise((resolve, reject) => {
    const tx = db.transaction('stories', 'readonly')
    const request = tx.objectStore('stories').getAll()
    request.onsuccess = () => resolve(request.result as Story[])
    request.onerror = () => reject(request.error)
  })
}

async function saveLocalStory(story: Story) {
  const db = await openDB()
  return new Promise<void>((resolve, reject) => {
    const tx = db.transaction('stories', 'readwrite')
    tx.objectStore('stories').put(story)
    tx.oncomplete = () => resolve()
    tx.onerror = () => reject(tx.error)
  })
}

async function deleteLocalStory(id: string) {
  const db = await openDB()
  return new Promise<void>((resolve, reject) => {
    const tx = db.transaction('stories', 'readwrite')
    tx.objectStore('stories').delete(id)
    tx.oncomplete = () => resolve()
    tx.onerror = () => reject(tx.error)
  })
}

async function resizeImage(file: File): Promise<Blob> {
  const bitmap = await createImageBitmap(file)
  const longest = Math.max(bitmap.width, bitmap.height)
  const scale = longest > 1600 ? 1600 / longest : 1
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(bitmap.width * scale)
  canvas.height = Math.round(bitmap.height * scale)
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('Could not prepare image')
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => blob ? resolve(blob) : reject(new Error('Could not process image')), 'image/jpeg', 0.82)
  })
}

function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: React.ReactNode }) {
  const panelRef = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const previous = document.activeElement as HTMLElement
    const panel = panelRef.current
    panel?.querySelector<HTMLElement>('button, input, textarea, select')?.focus()
    const keydown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
      if (event.key === 'Tab' && panel) {
        const elements = Array.from(panel.querySelectorAll<HTMLElement>('button:not([disabled]), input:not([disabled]), textarea, select, [tabindex]:not([tabindex="-1"])'))
        if (!elements.length) return
        if (event.shiftKey && document.activeElement === elements[0]) { event.preventDefault(); elements[elements.length - 1].focus() }
        else if (!event.shiftKey && document.activeElement === elements[elements.length - 1]) { event.preventDefault(); elements[0].focus() }
      }
    }
    document.addEventListener('keydown', keydown)
    document.body.style.overflow = 'hidden'
    return () => { document.removeEventListener('keydown', keydown); document.body.style.overflow = ''; previous?.focus() }
  }, [onClose])
  return <div className="modal-backdrop" role="presentation" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
    <div className="modal" role="dialog" aria-modal="true" aria-label={title} ref={panelRef}>
      <button className="modal-close" type="button" aria-label="Close" onClick={onClose}>×</button>
      {children}
    </div>
  </div>
}

function App() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [choice, setChoice] = useState<string | null>(null)
  const [recipe, setRecipe] = useState<typeof recipes[number] | null>(null)
  const [storyModal, setStoryModal] = useState(false)
  const [prefilledRecipe, setPrefilledRecipe] = useState<string | undefined>()
  const [localStories, setLocalStories] = useState<Story[]>([])
  const [filter, setFilter] = useState<'All' | Category>('All')
  const [challenge, setChallenge] = useState<boolean[]>(() => {
    try { return JSON.parse(localStorage.getItem('lemon-challenge') || '[false,false,false]') } catch { return [false, false, false] }
  })
  const [toast, setToast] = useState('')

  useEffect(() => { getLocalStories().then(setLocalStories).catch(() => setLocalStories([])) }, [])
  useEffect(() => { localStorage.setItem('lemon-challenge', JSON.stringify(challenge)) }, [challenge])
  useEffect(() => { if (!toast) return; const timer = window.setTimeout(() => setToast(''), 3500); return () => clearTimeout(timer) }, [toast])

  const openStory = (recipeId?: string) => { setPrefilledRecipe(recipeId); setStoryModal(true) }
  const allStories = [...localStories].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).concat(demoStories)
  const visibleStories = filter === 'All' ? allStories : allStories.filter(story => story.category === filter)

  const deleteStory = async (id: string) => { await deleteLocalStory(id); setLocalStories(items => items.filter(item => item.id !== id)); setToast('Local story removed.') }

  return (
    <>
      <header className="header">
        <div className="header-inner">
          <a className="brand" href="#top" aria-label="Lemon Day home"><LemonMark size={38} /><span>Lemon Day</span></a>
          <button className="menu-button" type="button" aria-expanded={menuOpen} onClick={() => setMenuOpen(!menuOpen)}>Menu</button>
          <nav className={menuOpen ? 'nav open' : 'nav'} aria-label="Main navigation">
            {['Celebrate', 'Recipes', 'Stories', 'Postcards'].map(label => <a key={label} href={`#${label.toLowerCase()}`} onClick={() => setMenuOpen(false)}>{label}</a>)}
          </nav>
        </div>
      </header>

      <main id="top">
        <section className="hero section" id="celebrate">
          <div className="hero-grid container">
            <div className="hero-copy">
              <span className="date-pill">November 30</span>
              <h1>A little sunshine for a grey day.</h1>
              <p>Celebrate the last day of November with something lemony, a little colour, and a kind gesture.</p>
              <div className="button-row">
                <a className="button yellow" href="#choose">Find your little sunshine</a>
                <a className="button outline" href="#recipes">Explore recipes</a>
              </div>
            </div>
            <div className="hero-art" aria-label="A lemon sun">
              <div className="sun-rays"></div>
              <LemonMark size={220} />
              <span className="spark spark-one">✦</span><span className="spark spark-two">✦</span>
            </div>
          </div>
        </section>

        <section className="why section">
          <div className="container">
            <div className="section-heading"><span className="eyebrow">Why Lemon Day?</span><h2>Small things. Brighter days.</h2></div>
            <p className="why-copy">November can feel cold and grey. Lemon Day is a chance to add a little colour, warmth and flavour to an ordinary day. Make something lemony, spend time with someone you like, or send a kind message.</p>
            <div className="accent-grid">
              <div><span>☀</span><strong>A little warmth</strong></div><div><span>◉</span><strong>A little colour</strong></div><div><span>♡</span><strong>A little kindness</strong></div>
            </div>
          </div>
        </section>

        <section className="choose section" id="choose">
          <div className="container">
            <div className="section-heading centered"><span className="eyebrow">Your little moment</span><h2>What does your day need?</h2></div>
            <div className="choice-grid">
              {[['warm','Something warm','A cosy cup'],['tasty','Something tasty','A bright recipe'],['share','Someone to share it with','A kind card']].map(([id,title,sub]) =>
                <button key={id} type="button" className={choice === id ? 'choice-card selected' : 'choice-card'} onClick={() => setChoice(id)}>
                  <span className="choice-icon">{id === 'warm' ? '☕' : id === 'tasty' ? '🍋' : '♡'}</span><strong>{title}</strong><span>{sub}</span>
                </button>)}
            </div>
            {choice && <div className="recommendation" role="status">
              {choice === 'warm' ? <>A warm cup of <strong>ginger tea</strong> might be just right. <button type="button" onClick={() => setRecipe(recipes[0])}>See tea recipe</button></> :
               choice === 'tasty' ? <>Try a bright, simple <strong>lemony recipe</strong>. <a href="#recipes">Explore recipes</a></> :
               <>Share a little colour with someone. <a href="#postcards">Make a postcard</a></>}
            </div>}
          </div>
        </section>

        <section className="recipes section" id="recipes">
          <div className="container">
            <div className="section-heading"><span className="eyebrow">Recipes</span><h2>A little lemon, a lot of flavour.</h2></div>
            <div className="recipe-grid">
              {recipes.map(item => <article className="recipe-card" key={item.id}>
                <div className="recipe-image" style={{ background: item.color }}><span>{item.emoji}</span></div>
                <div className="card-body"><h3>{item.title}</h3><p>{item.description}</p><div className="recipe-meta"><span>Approx. {item.time}</span><button type="button" onClick={() => setRecipe(item)}>View recipe</button></div></div>
              </article>)}
            </div>
          </div>
        </section>

        <section className="challenge section">
          <div className="container challenge-inner">
            <div><span className="eyebrow">The Little Sunshine Challenge</span><h2>Add a little light.</h2><p>Pick one, two, or all three. Celebrate your way.</p></div>
            <div className="challenge-panel">
              <div className="progress-top"><strong>{challenge.filter(Boolean).length}/3</strong><span>{challenge.every(Boolean) ? 'You’ve added a little sunshine to your day.' : 'Small actions count'}</span></div>
              {['Make something lemony.', 'Add a touch of yellow.', 'Share a little kindness.'].map((text, i) =>
                <label className="challenge-item" key={text}><input type="checkbox" checked={challenge[i]} onChange={() => setChallenge(items => items.map((value, index) => index === i ? !value : value))} /><span>{text}</span></label>)}
            </div>
          </div>
        </section>

        <section className="stories section" id="stories">
          <div className="container">
            <div className="stories-heading"><div className="section-heading"><span className="eyebrow">Stories</span><h2>Little moments of sunshine.</h2><p>See how others celebrate — and add a little moment of your own.</p></div><button className="button green" type="button" onClick={() => openStory()}>Share your sunshine</button></div>
            <div className="filters" aria-label="Filter stories">{categories.map(category => <button type="button" className={filter === category ? 'active' : ''} key={category} onClick={() => setFilter(category)}>{category}</button>)}</div>
            {visibleStories.length ? <div className="story-grid">{visibleStories.map(story => <StoryCard key={story.id} story={story} onDelete={deleteStory} />)}</div> : <div className="empty-state"><LemonMark size={70} /><h3>No little moments here yet.</h3><p>Be the first to add one in this category.</p></div>}
          </div>
        </section>

        <PostcardSection />
      </main>

      {recipe && <RecipeModal recipe={recipe} onClose={() => setRecipe(null)} onMade={() => { const id = recipe.id; setRecipe(null); openStory(id) }} />}
      {storyModal && <StoryModal prefilledRecipe={prefilledRecipe} onClose={() => setStoryModal(false)} onSaved={(story) => { setLocalStories(items => [story, ...items]); setFilter(story.category); setToast('Your local story was added.') }} />}
      {toast && <div className="toast" role="status">{toast}</div>}
    </>
  )
}

function StoryCard({ story, onDelete }: { story: Story; onDelete: (id: string) => void }) {
  const [url, setUrl] = useState('')
  useEffect(() => {
    if (!story.imageBlob) return
    const objectUrl = URL.createObjectURL(story.imageBlob)
    setUrl(objectUrl)
    return () => URL.revokeObjectURL(objectUrl)
  }, [story.imageBlob])
  return <article className="story-card">
    <div className={`story-image story-${story.category.replaceAll(' ', '-').toLowerCase()}`}>{url ? <img src={url} alt="" /> : <span>{story.category === 'Food & drinks' ? '🍋' : story.category === 'Yellow moments' ? '☀' : '♡'}</span>}</div>
    <div className="card-body"><div className="story-meta"><span>{story.category}</span>{story.status === 'demo' && <em>Demo story</em>}</div><p>{story.caption}</p><div className="story-author"><strong>{story.authorName || 'Sunshine friend'}</strong><time>{new Date(story.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</time></div>{story.status === 'local' && <button className="delete-story" type="button" onClick={() => onDelete(story.id)}>Delete local story</button>}</div>
  </article>
}

function RecipeModal({ recipe, onClose, onMade }: { recipe: typeof recipes[number]; onClose: () => void; onMade: () => void }) {
  return <Modal title={recipe.title} onClose={onClose}><span className="eyebrow">Recipe</span><h2>{recipe.title}</h2><div className="recipe-detail"><div><h3>Ingredients</h3><p>Serves 2</p><ul>{recipe.ingredients.map(item => <li key={item}>{item}</li>)}</ul></div><div><h3>Method</h3><ol>{recipe.steps.map(step => <li key={step}>{step}</li>)}</ol></div></div><button className="button yellow full" type="button" onClick={onMade}>I made this!</button></Modal>
}

function StoryModal({ prefilledRecipe, onClose, onSaved }: { prefilledRecipe?: string; onClose: () => void; onSaved: (story: Story) => void }) {
  const [preview, setPreview] = useState('')
  const [processed, setProcessed] = useState<Blob | null>(null)
  const [name, setName] = useState('')
  const [caption, setCaption] = useState('')
  const [category, setCategory] = useState<Category>('Food & drinks')
  const [selectedRecipe, setSelectedRecipe] = useState(prefilledRecipe || '')
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  const handleFile = async (selected?: File) => {
    setError('')
    if (!selected) return
    if (!['image/jpeg','image/png','image/webp'].includes(selected.type)) { setError('Please choose a JPG, PNG, or WebP image.'); return }
    if (selected.size > 10 * 1024 * 1024) { setError('Please choose an image smaller than 10 MB.'); return }
    try {
      const resized = await resizeImage(selected)
      if (resized.size > 2 * 1024 * 1024) {
        setError('The image is still large. Please choose a smaller original.')
        return
      }
      setProcessed(resized); setPreview(URL.createObjectURL(resized))
    } catch { setError('We could not process that image. Please try another file.') }
  }
  useEffect(() => () => { if (preview) URL.revokeObjectURL(preview) }, [preview])

  const onDrop = (event: DragEvent<HTMLLabelElement>) => { event.preventDefault(); handleFile(event.dataTransfer.files[0]) }
  const submit = async (event: FormEvent) => {
    event.preventDefault()
    if (!processed || !caption.trim()) { setError(!processed ? 'Please add a photo.' : 'Please add your little story.'); return }
    setSaving(true)
    const story: Story = { id: crypto.randomUUID(), authorName: name.trim(), caption: caption.trim(), category, recipeId: selectedRecipe || undefined, imagePath: `local://${crypto.randomUUID()}`, imageBlob: processed, createdAt: new Date().toISOString(), status: 'local' }
    try { await saveLocalStory(story); onSaved(story); onClose() } catch { setError('The story could not be saved on this device.') } finally { setSaving(false) }
  }

  return <Modal title="Share your sunshine" onClose={onClose}><span className="eyebrow">Share your sunshine</span><h2>Add a little moment</h2><p className="modal-note">Prototype: your story is saved on this device only.</p>
    <form className="story-form" onSubmit={submit}>
      <label className="upload-box" onDragOver={(e) => e.preventDefault()} onDrop={onDrop}>
        {preview ? <><img src={preview} alt="Selected photo preview" /><span>Replace photo</span></> : <><strong>Choose or drop a photo</strong><span>JPG, PNG, or WebP · up to 10 MB</span></>}
        <input type="file" accept="image/jpeg,image/png,image/webp" onChange={(e: ChangeEvent<HTMLInputElement>) => handleFile(e.target.files?.[0])} />
      </label>
      {preview && <button type="button" className="text-button" onClick={() => { setProcessed(null); setPreview('') }}>Remove photo</button>}
      <label>Your name <span>optional</span><input value={name} maxLength={30} onChange={(e) => setName(e.target.value)} placeholder="Sunshine friend" /></label>
      <label>Your little story *<textarea value={caption} maxLength={240} required onChange={(e) => setCaption(e.target.value)} placeholder="What brightened your day?" /><small>{caption.length}/240</small></label>
      <div className="form-row"><label>Category<select value={category} onChange={(e) => setCategory(e.target.value as Category)}>{categories.slice(1).map(item => <option key={item}>{item}</option>)}</select></label><label>Recipe <span>optional</span><select value={selectedRecipe} onChange={(e) => setSelectedRecipe(e.target.value)}><option value="">No recipe</option>{recipes.map(item => <option key={item.id} value={item.id}>{item.title}</option>)}</select></label></div>
      {error && <p className="form-error" role="alert">{error}</p>}
      <button className="button yellow full" type="submit" disabled={saving}>{saving ? 'Saving…' : 'Add to my preview'}</button>
    </form>
  </Modal>
}

function PostcardSection() {
  const [template, setTemplate] = useState(0)
  const [message, setMessage] = useState('A little sunshine, just for you.')
  const [personal, setPersonal] = useState('')
  const [copied, setCopied] = useState(false)
  const canShare = typeof (navigator as unknown as { share?: unknown }).share === 'function'
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const messages = ['A little sunshine, just for you.', 'You bring colour to my grey days.', 'Wish you were here. The kettle’s on.']
  useEffect(() => { drawPostcard(canvasRef.current, template, message, personal) }, [template, message, personal])

  const download = () => {
    const canvas = canvasRef.current
    if (!canvas) return
    const link = document.createElement('a')
    link.download = 'lemon-day-postcard.png'
    link.href = canvas.toDataURL('image/png')
    link.click()
  }
  const copy = async () => { await navigator.clipboard.writeText(personal ? `${message}\n${personal}` : message); setCopied(true); setTimeout(() => setCopied(false), 1800) }
  const share = async () => {
    const canvas = canvasRef.current
    if (!canvas || !navigator.share) return
    canvas.toBlob(async blob => { if (blob) await navigator.share({ files: [new File([blob], 'lemon-day-postcard.png', { type: 'image/png' })], title: 'Lemon Day postcard' }) })
  }
  return <section className="postcards section" id="postcards"><div className="container"><div className="section-heading"><span className="eyebrow">Postcards</span><h2>Send a little sunshine.</h2></div><div className="postcard-grid">
    <div className="postcard-controls"><fieldset><legend>Choose a template</legend><div className="template-grid">{[0,1,2].map(index => <button type="button" key={index} className={template === index ? 'template active' : 'template'} onClick={() => setTemplate(index)} aria-label={`Template ${index + 1}`}><span className={`template-preview template-${index}`}><LemonMark size={32} /></span></button>)}</div></fieldset>
      <fieldset><legend>Choose a message</legend><div className="message-options">{messages.map(text => <label key={text}><input type="radio" name="message" value={text} checked={message === text} onChange={() => setMessage(text)} /><span>{text}</span></label>)}</div></fieldset>
      <label>Your little note <small>{personal.length}/80</small><textarea maxLength={80} value={personal} onChange={(e) => setPersonal(e.target.value)} placeholder="A few words of your own…" /></label></div>
    <div className="postcard-preview"><canvas ref={canvasRef} width={1080} height={1350} aria-label="Postcard preview" /></div>
  </div><div className="postcard-actions"><button className="button yellow" type="button" onClick={download}>Download PNG</button><button className="button outline" type="button" onClick={copy}>{copied ? 'Copied!' : 'Copy message'}</button>{canShare && <button className="button green" type="button" onClick={share}>Share postcard</button>}</div></div></section>
}

function wrapText(ctx: CanvasRenderingContext2D, text: string, maxWidth: number) {
  const words = text.split(' ')
  const lines: string[] = []
  let line = ''
  for (const word of words) {
    const test = line ? `${line} ${word}` : word
    if (ctx.measureText(test).width > maxWidth && line) { lines.push(line); line = word } else line = test
  }
  if (line) lines.push(line)
  return lines
}

function drawPostcard(canvas: HTMLCanvasElement | null, template: number, message: string, personal: string) {
  if (!canvas) return
  const ctx = canvas.getContext('2d')
  if (!ctx) return
  ctx.clearRect(0, 0, 1080, 1350)
  ctx.fillStyle = template === 0 ? '#F6D649' : template === 1 ? '#435B35' : '#F5F0DE'
  ctx.fillRect(0, 0, 1080, 1350)
  ctx.fillStyle = template === 1 ? '#FFFDF5' : '#23291F'
  ctx.beginPath(); ctx.arc(template === 1 ? 780 : 540, 395, template === 2 ? 220 : 260, 0, Math.PI * 2); ctx.fillStyle = template === 1 ? '#F6D649' : template === 2 ? '#435B35' : '#FFFDF5'; ctx.fill()
  ctx.strokeStyle = template === 1 ? '#435B35' : '#F6D649'; ctx.lineWidth = 18
  for (let i = 0; i < 8; i++) { ctx.beginPath(); const angle = i * Math.PI / 4; ctx.moveTo((template === 1 ? 780 : 540) + Math.cos(angle)*300, 395 + Math.sin(angle)*300); ctx.lineTo((template === 1 ? 780 : 540) + Math.cos(angle)*345, 395 + Math.sin(angle)*345); ctx.stroke() }
  ctx.fillStyle = template === 1 ? '#FFFDF5' : '#23291F'
  ctx.textAlign = 'center'; ctx.font = '700 58px system-ui, sans-serif'
  const lines = wrapText(ctx, message, 820)
  lines.forEach((line, i) => ctx.fillText(line, 540, 820 + i * 76))
  if (personal) { ctx.font = 'italic 38px system-ui, sans-serif'; ctx.globalAlpha = .82; wrapText(ctx, personal, 820).slice(0, 3).forEach((line, i) => ctx.fillText(line, 540, 1050 + i * 48)); ctx.globalAlpha = 1 }
  ctx.font = '600 28px system-ui, sans-serif'; ctx.fillStyle = template === 1 ? '#FFFDF5' : '#435B35'; ctx.fillText('Lemon Day · November 30', 540, 1270)
}

export default App
