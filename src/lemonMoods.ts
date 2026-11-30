import skater from './assets/lemon-moods/cutouts/skater.png'
import musicLover from './assets/lemon-moods/cutouts/music-lover.png'
import roller from './assets/lemon-moods/cutouts/roller.png'
import bookworm from './assets/lemon-moods/cutouts/bookworm.png'
import ukulele from './assets/lemon-moods/cutouts/ukulele.png'
import photographer from './assets/lemon-moods/cutouts/photographer.png'
import artist from './assets/lemon-moods/cutouts/artist.png'
import dreamer from './assets/lemon-moods/cutouts/dreamer.png'
import tennis from './assets/lemon-moods/cutouts/tennis.png'
import sunny from './assets/lemon-moods/cutouts/sunny.png'

export const lemonMoods = [
  { id: 'skater', name: 'Skater Lemon', image: skater, description: 'Bold, spontaneous, and ready to turn an ordinary day into a little adventure', alt: 'A cheerful lemon riding a skateboard in a red cap' },
  { id: 'music-lover', name: 'Music Lover Lemon', image: musicLover, description: 'Moving to your own rhythm, with a favourite song for every feeling', alt: 'A happy lemon listening to music through pink headphones' },
  { id: 'roller', name: 'Free Spirit Lemon', image: roller, description: 'Light-hearted and carefree, rolling wherever your curiosity takes you', alt: 'A smiling lemon gliding on turquoise roller skates' },
  { id: 'bookworm', name: 'Bookworm Lemon', image: bookworm, description: 'Curious and thoughtful, finding a whole new world in the little things', alt: 'A lemon in round glasses reading a blue book' },
  { id: 'ukulele', name: 'Musical Lemon', image: ukulele, description: 'Playful and expressive, ready to fill the day with your own little melody', alt: 'A joyful lemon playing a red ukulele' },
  { id: 'photographer', name: 'Explorer Lemon', image: photographer, description: 'Always noticing something wonderful and collecting moments worth remembering', alt: 'A waving lemon carrying a turquoise camera' },
  { id: 'artist', name: 'Artist Lemon', image: artist, description: 'Full of imagination, adding a splash of colour to everything you do', alt: 'A winking lemon in a pink beret holding a paintbrush and palette' },
  { id: 'dreamer', name: 'Dreamer Lemon', image: dreamer, description: 'Gentle and hopeful, letting your imagination float a little higher today', alt: 'A dreamy lemon holding a pink balloon' },
  { id: 'tennis', name: 'Sporty Lemon', image: tennis, description: 'Energetic and determined, taking on the day one joyful little win at a time', alt: 'An energetic lemon with a tennis racket and turquoise trainers' },
  { id: 'sunny', name: 'Sunny Lemon', image: sunny, description: 'Easy-going and cheerful, making time for small pleasures and a little sunshine', alt: 'A relaxed lemon with sunglasses and a pink ice cream' },
] as const

export type LemonMood = (typeof lemonMoods)[number]

export function pickLemonMood(previousId?: LemonMood['id']): LemonMood {
  const choices = lemonMoods.filter(mood => mood.id !== previousId)
  return choices[Math.floor(Math.random() * choices.length)]!
}

export function moodPhrase(mood: LemonMood) {
  return `${/^[aeiou]/i.test(mood.name) ? 'an' : 'a'} ${mood.name}`
}
