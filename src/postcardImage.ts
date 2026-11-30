import blue from './assets/postcards/blue-lemons.webp'
import yellow from './assets/postcards/yellow-lemons.webp'
import slices from './assets/postcards/lemon-slices.webp'
import type { LemonMood } from './lemonMoods'
import { moodPhrase } from './lemonMoods'
import { siteLink } from './sharing'

export const postcardDesigns = [
  { src: blue, label: 'Lemons on blue' },
  { src: yellow, label: 'Lemons on yellow' },
  { src: slices, label: 'Lemon slices' },
] as const
export const postcardMessages = ['A little sunshine, just for you 🌞', 'You bring colour to my grey days 🌈', 'Wish you were here. The kettle’s on 🫖'] as const
export type PostcardDraft = { template: number; message: string; personal: string }
export const defaultPostcard: PostcardDraft = { template: 0, message: postcardMessages[0], personal: '' }

export function postcardText(draft: PostcardDraft) { return draft.personal.trim() || draft.message }

export function readPostcardDraft(): PostcardDraft {
  try {
    const draft = JSON.parse(sessionStorage.getItem('lemon-postcard') || 'null')
    if (draft && Number.isInteger(draft.template) && draft.template >= 0 && draft.template < 3 && typeof draft.message === 'string' && typeof draft.personal === 'string') {
      return { template: draft.template, message: draft.personal.trim() ? '' : draft.message.slice(0, 140), personal: draft.personal.slice(0, 140) }
    }
  } catch { /* Drafts are optional when storage is unavailable. */ }
  return defaultPostcard
}

const images = new Map<string, Promise<HTMLImageElement>>()
export function loadImage(src: string) {
  if (!images.has(src)) images.set(src, new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image()
    image.onload = () => { image.decode().then(() => resolve(image)).catch(() => resolve(image)) }
    image.onerror = () => { images.delete(src); reject(new Error('Could not load this image.')) }
    image.src = src
  }))
  return images.get(src)!
}

function pngFile(canvas: HTMLCanvasElement, name: string): Promise<File> {
  return new Promise((resolve, reject) => canvas.toBlob(blob => {
    if (blob) resolve(new File([blob], name, { type: 'image/png' }))
    else reject(new Error('Could not prepare this image.'))
  }, 'image/png'))
}

export function wrapPostcardText(ctx: CanvasRenderingContext2D, text: string, maxWidth: number) {
  const lines: string[] = []
  for (const paragraph of text.split('\n')) {
    let line = ''
    for (const word of paragraph.split(/\s+/).filter(Boolean)) {
      if (ctx.measureText(line ? `${line} ${word}` : word).width <= maxWidth) {
        line = line ? `${line} ${word}` : word
        continue
      }
      if (line) { lines.push(line); line = '' }
      // Handle a long word too, without splitting an emoji sequence in half.
      const characters = Array.from(new Intl.Segmenter(undefined, { granularity: 'grapheme' }).segment(word), segment => segment.segment)
      for (const character of characters) {
        if (line && ctx.measureText(line + character).width > maxWidth) { lines.push(line); line = character }
        else line += character
      }
    }
    lines.push(line)
  }
  return lines
}

export function drawCover(ctx: CanvasRenderingContext2D, image: HTMLImageElement, width: number, height: number) {
  const scale = Math.max(width / image.naturalWidth, height / image.naturalHeight)
  const w = image.naturalWidth * scale, h = image.naturalHeight * scale
  ctx.drawImage(image, (width - w) / 2, (height - h) / 2, w, h)
}

function blurPixels(data: Uint8ClampedArray, width: number, height: number, horizontal: boolean) {
  const result = new Uint8ClampedArray(data.length)
  const radius = 6, diameter = radius * 2 + 1
  const length = horizontal ? width : height, rows = horizontal ? height : width
  for (let row = 0; row < rows; row++) {
    const pixel = (position: number) => ((horizontal ? row * width + Math.max(0, Math.min(length - 1, position)) : Math.max(0, Math.min(length - 1, position)) * width + row) * 4)
    const sums = [0, 0, 0, 0]
    for (let offset = -radius; offset <= radius; offset++) for (let channel = 0; channel < 4; channel++) sums[channel] += data[pixel(offset) + channel]
    for (let position = 0; position < length; position++) {
      const index = pixel(position)
      for (let channel = 0; channel < 4; channel++) {
        result[index + channel] = sums[channel] / diameter
        sums[channel] += data[pixel(position + radius + 1) + channel] - data[pixel(position - radius) + channel]
      }
    }
  }
  return result
}

function blurredBackdrop(canvas: HTMLCanvasElement) {
  const blurred = document.createElement('canvas')
  blurred.width = Math.round(canvas.width / 8)
  blurred.height = Math.round(canvas.height / 8)
  const ctx = blurred.getContext('2d')
  if (!ctx) return canvas
  ctx.imageSmoothingQuality = 'high'
  ctx.drawImage(canvas, 0, 0, blurred.width, blurred.height)
  const pixels = ctx.getImageData(0, 0, blurred.width, blurred.height)
  let data = pixels.data
  // Three separable box passes approximate Gaussian blur without Canvas filter,
  // which is missing from some mobile browsers.
  for (let pass = 0; pass < 3; pass++) {
    data = blurPixels(data, blurred.width, blurred.height, true)
    data = blurPixels(data, blurred.width, blurred.height, false)
  }
  pixels.data.set(data)
  ctx.putImageData(pixels, 0, 0)
  return blurred
}

export async function renderPostcard(draft: PostcardDraft, aspect = 2 / 3, viewportWidth = 390) {
  const image = await loadImage(postcardDesigns[draft.template].src)
  await document.fonts.load('700 24px Onest')
  await document.fonts.ready
  const canvas = document.createElement('canvas')
  canvas.width = 1080
  canvas.height = Math.round(canvas.width / Math.max(.35, Math.min(aspect, .85)))
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('Could not create your postcard.')
  const { width, height } = canvas
  drawCover(ctx, image, width, height)
  const unit = canvas.width / viewportWidth
  const panelX = 24 * unit
  const panelWidth = canvas.width - panelX * 2
  let size = Math.max(22, Math.min(viewportWidth * .063, 34)) * unit
  let lines: string[] = []
  do {
    ctx.font = `700 ${size}px Onest, system-ui, sans-serif`
    lines = wrapPostcardText(ctx, postcardText(draft), panelWidth - 48 * unit)
    if (lines.length * size * 1.3 <= height * .45) break
    size -= 2
  } while (size > 38)
  const lineHeight = size * 1.3
  const panelHeight = lines.length * lineHeight + 56 * unit
  const panel = { x: panelX, y: (height - panelHeight) / 2, w: panelWidth, h: panelHeight }
  ctx.save()
  ctx.beginPath(); ctx.roundRect(panel.x, panel.y, panel.w, panel.h, 28 * unit); ctx.clip()
  ctx.imageSmoothingEnabled = true
  ctx.imageSmoothingQuality = 'high'
  ctx.drawImage(blurredBackdrop(canvas), 0, 0, width, height)
  ctx.fillStyle = 'rgba(255,255,255,.82)'
  ctx.fillRect(panel.x, panel.y, panel.w, panel.h)
  ctx.restore()
  ctx.fillStyle = '#27362c'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'
  lines.forEach((line, index) => ctx.fillText(line, width / 2, height / 2 + (index - (lines.length - 1) / 2) * lineHeight))
  return pngFile(canvas, 'lemon-day-postcard.png')
}

export async function renderLemonReward(mood: LemonMood) {
  const [image] = await Promise.all([
    loadImage(mood.image),
    document.fonts.load('400 38px Onest'),
    document.fonts.load('700 78px Onest'),
  ])
  const canvas = document.createElement('canvas')
  canvas.width = 1080; canvas.height = 1920
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('Could not prepare your mood image')
  ctx.fillStyle = '#314cd9'
  ctx.fillRect(0, 0, canvas.width, canvas.height)
  ctx.textAlign = 'center'
  ctx.textBaseline = 'alphabetic'
  ctx.fillStyle = '#faed7c'
  ctx.font = '700 80px Onest, sans-serif'
  ctx.fillText('LEMON DAY', 540, 160)
  ctx.fillStyle = '#fff'
  ctx.font = '700 28px Onest, sans-serif'
  ctx.fillText('MY MOOD TODAY', 540, 220)

  const scale = Math.min(880 / image.naturalWidth, 950 / image.naturalHeight)
  const imageWidth = image.naturalWidth * scale
  const imageHeight = image.naturalHeight * scale
  ctx.imageSmoothingEnabled = true
  ctx.imageSmoothingQuality = 'high'
  ctx.drawImage(image, (1080 - imageWidth) / 2, 280 + (950 - imageHeight) / 2, imageWidth, imageHeight)

  ctx.font = '400 42px Onest, sans-serif'
  ctx.fillText('Today I’m', 540, 1290)
  ctx.fillStyle = '#faed7c'
  let nameSize = 78
  do {
    ctx.font = `700 ${nameSize}px Onest, sans-serif`
    if (ctx.measureText(moodPhrase(mood)).width <= 880) break
    nameSize -= 2
  } while (nameSize > 54)
  ctx.fillText(moodPhrase(mood), 540, 1400)

  ctx.fillStyle = '#fff'
  ctx.font = '400 38px Onest, sans-serif'
  const description = wrapPostcardText(ctx, mood.description, 820)
  description.forEach((line, index) => ctx.fillText(line, 540, 1505 + index * 54))
  ctx.font = '700 30px Onest, sans-serif'
  ctx.fillText('Find your lemon mood', 540, 1760)
  const link = new URL(siteLink())
  ctx.font = '400 28px Onest, sans-serif'
  ctx.fillText(`${link.host}${link.pathname}`, 540, 1820)
  return pngFile(canvas, `lemon-day-${mood.id}-mood.png`)
}
