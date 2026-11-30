import letterL from './assets/figma-hero/headline/L.svg?inline'
import letterE from './assets/figma-hero/headline/E.svg?inline'
import letterM from './assets/figma-hero/headline/M.svg?inline'
import letterO from './assets/figma-hero/headline/O.svg?inline'
import letterN from './assets/figma-hero/headline/N.svg?inline'
import letterD from './assets/figma-hero/headline/D.svg?inline'
import letterA from './assets/figma-hero/headline/A.svg?inline'
import letterY from './assets/figma-hero/headline/Y.svg?inline'

// Exact outlined paths from the Figma headline; positions use percentages of its 353 × 94 frame.
export const HERO_LETTERS = {
  LEMON: [
    { character: 'L', src: letterL, left: 3.345043, top: 10.3638237, width: 10.5439088, height: 92.5582266 },
    { character: 'E', src: letterE, left: 19.3184278, top: 11.3850989, width: 11.0223087, height: 92.446816 },
    { character: 'M', src: letterM, left: 35.8498584, top: 11.123395, width: 17.011898, height: 90.0532008 },
    { character: 'O', src: letterO, left: 55.9345609, top: 16.014883, width: 23.1237301, height: 82.8127766 },
    { character: 'N', src: letterN, left: 83.2235127, top: 15.9808404, width: 14.0657224, height: 81.9568495 },
  ],
  DAY: [
    { character: 'D', src: letterD, left: 24.8875354, top: 14.5056631, width: 11.8640227, height: 83.6581667 },
    { character: 'A', src: letterA, left: 42.6570822, top: 9.3221167, width: 11.8446176, height: 92.467245 },
    { character: 'Y', src: letterY, left: 60.7637394, top: 16.1850957, width: 14.1473088, height: 80.7475284 },
  ],
} as const
