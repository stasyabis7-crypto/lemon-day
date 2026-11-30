import blue from './assets/web/postcards/blue-lemons.webp'
import yellow from './assets/web/postcards/yellow-lemons.webp'
import slices from './assets/web/postcards/lemon-slices.webp'
import blueThumbnail from './assets/web/postcards/blue-lemons-thumb.webp'
import yellowThumbnail from './assets/web/postcards/yellow-lemons-thumb.webp'
import slicesThumbnail from './assets/web/postcards/lemon-slices-thumb.webp'

export const postcardDesigns = [
  { src: blue, thumbnail: blueThumbnail, label: 'Lemons on blue' },
  { src: yellow, thumbnail: yellowThumbnail, label: 'Lemons on yellow' },
  { src: slices, thumbnail: slicesThumbnail, label: 'Lemon slices' },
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
