import type { CSSProperties } from 'react'
import type { MotionProps, Transition } from 'motion/react'

// Geometry and keyframe values are exported from the user's Figma hero, frame 0:4.
// Entrance animations play once; the component adds ambient motion afterward.
type HeroId = 'straw' | 'caption' | 'lemonDate' | 'lemonFace' | 'lemonTop' | 'button' | 'leaf'
type Entrance = {
  initial: Record<string, number>
  animate: Record<string, number | number[]>
  transition: Transition
  style: CSSProperties
  transformTemplate?: MotionProps['transformTemplate']
}
const transformTemplate: MotionProps['transformTemplate'] = (_, generated) => `var(--motion-layout-transform, translate(0px)) ${generated === 'none' ? '' : generated}`

export const HERO_ENTRANCE_MS = 2250
const entranceDuration = HERO_ENTRANCE_MS / 1000

const entrances: Record<HeroId, Entrance> = {
  straw: {
    style: { transformOrigin: '50% 50%' },
    initial: { opacity: 0, rotate: 28, x: 66, y: -74, },
    animate: { opacity: [0, 0, 1, 1], rotate: [28, 28, -3, 0, 0], x: [66, 66, -2, 0, 0], y: [-74, -74, 3, 0, 0], },
    transition: { opacity: { duration: entranceDuration, times: [0, 0.4, 0.4422, 1], ease: ["linear", "easeOut", "linear"], repeat: 0 }, rotate: { duration: entranceDuration, times: [0, 0.4, 0.4844, 0.52, 1], ease: ["linear", "easeOut", "easeInOut", "linear"], repeat: 0 }, x: { duration: entranceDuration, times: [0, 0.4, 0.4844, 0.52, 1], ease: ["linear", "easeOut", "easeInOut", "linear"], repeat: 0 }, y: { duration: entranceDuration, times: [0, 0.4, 0.4844, 0.52, 1], ease: ["linear", "easeOut", "easeInOut", "linear"], repeat: 0 }, },
    transformTemplate,
  },
  lemonDate: {
    style: { transformOrigin: '50% 50%' },
    initial: { opacity: 0, rotate: -112, x: -440, y: 150, },
    animate: { opacity: [0, 0, 1, 1], rotate: [-112, -112, 4, 0, 0], x: [-440, -440, 8, 0, 0], y: [150, 150, -4, 0, 0], },
    transition: { opacity: { duration: entranceDuration, times: [0, 0.3067, 0.3333, 1], ease: ["linear", "easeOut", "linear"], repeat: 0 }, rotate: { duration: entranceDuration, times: [0, 0.3067, 0.4844, 0.5378, 1], ease: ["linear", "easeOut", "easeInOut", "linear"], repeat: 0 }, x: { duration: entranceDuration, times: [0, 0.3067, 0.4844, 0.5378, 1], ease: ["linear", "easeOut", "easeInOut", "linear"], repeat: 0 }, y: { duration: entranceDuration, times: [0, 0.3067, 0.4844, 0.5378, 1], ease: ["linear", "easeOut", "easeInOut", "linear"], repeat: 0 }, },
    transformTemplate,
  },
  lemonFace: {
    style: { transformOrigin: '0 0', transform: 'var(--motion-layout-transform, translate(0px)) translate(calc(var(--motion-origin-x, 0) * 1%), calc(var(--motion-origin-y, 0) * 1%)) var(--motion-design-transform-inverse, matrix(0.55909, -0.829107, 0.829107, 0.55909, 0, 0)) translate(calc(var(--motion-translate-x, 0) * 1px), calc(var(--motion-translate-y, 0) * 1px)) rotate(calc(var(--motion-rotate, 0) * 1rad)) var(--motion-design-transform, matrix(0.55909, 0.829107, -0.829107, 0.55909, 0, 0)) translate(calc(var(--motion-origin-x, 0) * -1%), calc(var(--motion-origin-y, 0) * -1%))' },
    initial: { '--motion-origin-x': 50, '--motion-origin-y': 50, '--motion-rotate': 1.658063, '--motion-translate-x': 430, '--motion-translate-y': -85, opacity: 0, },
    animate: { '--motion-rotate': [1.658063, 1.658063, -0.069813, 0, 0], '--motion-translate-x': [430, 430, -8, 0, 0], '--motion-translate-y': [-85, -85, 3, 0, 0], opacity: [0, 0, 1, 1], },
    transition: { '--motion-rotate': { duration: entranceDuration, times: [0, 0.2556, 0.4289, 0.48, 1], ease: ["linear", "easeOut", "easeInOut", "linear"], repeat: 0 }, '--motion-translate-x': { duration: entranceDuration, times: [0, 0.2556, 0.4289, 0.48, 1], ease: ["linear", "easeOut", "easeInOut", "linear"], repeat: 0 }, '--motion-translate-y': { duration: entranceDuration, times: [0, 0.2556, 0.4289, 0.48, 1], ease: ["linear", "easeOut", "easeInOut", "linear"], repeat: 0 }, opacity: { duration: entranceDuration, times: [0, 0.2556, 0.2822, 1], ease: ["linear", "easeOut", "linear"], repeat: 0 }, },
  },
  caption: {
    style: { transformOrigin: '50% 50%' },
    initial: { opacity: 0, y: -14, },
    animate: { opacity: [0, 0, 1, 1], y: [-14, -14, 0, 0], },
    transition: { duration: entranceDuration, times: [0, 0.0178, 0.1378, 1], ease: ["linear", "easeOut", "linear"], repeat: 0, },
    transformTemplate,
  },
  lemonTop: {
    style: { transformOrigin: '0 0', transform: 'var(--motion-layout-transform, translate(0px)) translate(calc(var(--motion-origin-x, 0) * 1%), calc(var(--motion-origin-y, 0) * 1%)) var(--motion-design-transform-inverse, matrix(-0.170475, -0.985362, 0.985362, -0.170475, 0, 0)) translate(calc(var(--motion-translate-x, 0) * 1px), calc(var(--motion-translate-y, 0) * 1px)) rotate(calc(var(--motion-rotate, 0) * 1rad)) var(--motion-design-transform, matrix(-0.170475, 0.985362, -0.985362, -0.170475, 0, 0)) translate(calc(var(--motion-origin-x, 0) * -1%), calc(var(--motion-origin-y, 0) * -1%))' },
    initial: { '--motion-origin-x': 50, '--motion-origin-y': 50, '--motion-rotate': -1.832596, '--motion-translate-x': -270, '--motion-translate-y': -170, opacity: 0, },
    animate: { '--motion-rotate': [-1.832596, -1.832596, 0.069813, 0, 0], '--motion-translate-x': [-270, -270, 6, 0, 0], '--motion-translate-y': [-170, -170, 3, 0, 0], opacity: [0, 0, 1, 1], },
    transition: { '--motion-rotate': { duration: entranceDuration, times: [0, 0.2178, 0.3622, 0.4111, 1], ease: ["linear", "easeOut", "easeInOut", "linear"], repeat: 0 }, '--motion-translate-x': { duration: entranceDuration, times: [0, 0.2178, 0.3622, 0.4111, 1], ease: ["linear", "easeOut", "easeInOut", "linear"], repeat: 0 }, '--motion-translate-y': { duration: entranceDuration, times: [0, 0.2178, 0.3622, 0.4111, 1], ease: ["linear", "easeOut", "easeInOut", "linear"], repeat: 0 }, opacity: { duration: entranceDuration, times: [0, 0.2178, 0.2444, 1], ease: ["linear", "easeOut", "linear"], repeat: 0 }, },
  },
  button: {
    style: { transformOrigin: '50% 50%' },
    initial: { opacity: 0, scale: 0.96, y: 44, },
    animate: { opacity: [0, 0, 1, 1], scale: [0.96, 0.96, 1.01, 1, 1], y: [44, 44, -5, 0, 0], },
    transition: { opacity: { duration: entranceDuration, times: [0, 0.5222, 0.5956, 1], ease: ["linear", "easeOut", "linear"], repeat: 0 }, scale: { duration: entranceDuration, times: [0, 0.5222, 0.6133, 0.6578, 1], ease: ["linear", "easeOut", "easeInOut", "linear"], repeat: 0 }, y: { duration: entranceDuration, times: [0, 0.5222, 0.6133, 0.6578, 1], ease: ["linear", "easeOut", "easeInOut", "linear"], repeat: 0 }, },
    transformTemplate,
  },
  leaf: {
    style: { transformOrigin: '0 0', transform: 'var(--motion-layout-transform, translate(0px)) translate(calc(var(--motion-origin-x, 0) * 1%), calc(var(--motion-origin-y, 0) * 1%)) var(--motion-design-transform-inverse, matrix(-0.5, 0.866025, -0.866025, -0.5, 0, 0)) translate(calc(var(--motion-translate-x, 0) * 1px), calc(var(--motion-translate-y, 0) * 1px)) rotate(calc(var(--motion-rotate, 0) * 1rad)) var(--motion-design-transform, matrix(-0.5, -0.866025, 0.866025, -0.5, 0, 0)) translate(calc(var(--motion-origin-x, 0) * -1%), calc(var(--motion-origin-y, 0) * -1%))' },
    initial: { '--motion-origin-x': 50, '--motion-origin-y': 50, '--motion-rotate': 0.418879, '--motion-translate-x': 245, '--motion-translate-y': -145, opacity: 0, },
    animate: { '--motion-rotate': [0.418879, 0.418879, -0.087266, 0.034907, 0, 0], '--motion-translate-x': [245, 245, 25, -3, 0, 0], '--motion-translate-y': [-145, -145, -16, 4, 0, 0], opacity: [0, 0, 1, 1], },
    transition: { '--motion-rotate': { duration: entranceDuration, times: [0, 0.6756, 0.7778, 0.8289, 0.8844, 1], ease: ["linear", "easeOut", "easeInOut", "easeInOut", "linear"], repeat: 0 }, '--motion-translate-x': { duration: entranceDuration, times: [0, 0.6756, 0.7778, 0.8289, 0.8844, 1], ease: ["linear", "easeOut", "easeInOut", "easeInOut", "linear"], repeat: 0 }, '--motion-translate-y': { duration: entranceDuration, times: [0, 0.6756, 0.7778, 0.8289, 0.8844, 1], ease: ["linear", "easeOut", "easeInOut", "easeInOut", "linear"], repeat: 0 }, opacity: { duration: entranceDuration, times: [0, 0.6756, 0.7067, 1], ease: ["linear", "easeOut", "linear"], repeat: 0 }, },
  },
}

export const HERO_FLICKER: Record<string, { periodMs: number; delayMs: number }> = {
  'LEMON-0': { periodMs: 2130, delayMs: 60 },
  'LEMON-1': { periodMs: 2790, delayMs: 220 },
  'LEMON-2': { periodMs: 1870, delayMs: 740 },
  'LEMON-3': { periodMs: 3170, delayMs: 780 },
  'LEMON-4': { periodMs: 2410, delayMs: 1250 },
  'DAY-0': { periodMs: 2970, delayMs: 1440 },
  'DAY-1': { periodMs: 2230, delayMs: 1910 },
  'DAY-2': { periodMs: 2630, delayMs: 2140 },
}
export const HERO_FLICKER_LOW_POINT = .22

function scaleTranslations(target: Record<string, number | number[]>, unit: number) {
  return Object.fromEntries(Object.entries(target).map(([key, value]) => {
    const scale = key === 'x' || key === 'y' || key === '--motion-translate-x' || key === '--motion-translate-y' ? unit : 1
    return [key, Array.isArray(value) ? value.map(number => number * scale) : value * scale]
  }))
}

export function getHeroMotion(id: HeroId, ready: boolean, reduceMotion: boolean, unit = 1, settled = false): MotionProps {
  const source = entrances[id]
  const definition = { ...source, initial: scaleTranslations(source.initial, unit), animate: scaleTranslations(source.animate, unit) }
  if (reduceMotion || settled) {
    const resting = Object.fromEntries(Object.entries({ ...definition.initial, ...definition.animate }).map(([key, value]) => [key, Array.isArray(value) ? (value.at(-1) ?? 0) : value]))
    return { ...definition, initial: false, animate: resting, transition: { duration: 0 } }
  }
  return { ...definition, animate: ready ? definition.animate : definition.initial, transition: ready ? definition.transition : { duration: 0 } }
}

export function textReveal(word: 'LEMON' | 'DAY', index: number, ready: boolean, reduceMotion: boolean, unit = 1): MotionProps {
  const timing = word === 'LEMON'
    ? { start: .34, duration: .40566, stagger: .22717 }
    : { start: .89, duration: .461538, stagger: .258462 }
  const order = Math.abs(index - (word.length - 1) / 2)
  const initial = { opacity: 0, y: 30 * unit, rotate: -7, scale: .86 }
  const final = { opacity: 1, y: 0, rotate: 0, scale: 1 }
  return {
    initial: reduceMotion ? false : initial,
    animate: reduceMotion || ready ? final : initial,
    transition: reduceMotion || !ready ? { duration: 0 } : { duration: timing.duration / 2, delay: (timing.start + order * timing.stagger) / 2, ease: [0, 0, .58, 1] },
  }
}

export function getStrawDropMotion(unit: number, reduceMotion: boolean): MotionProps {
  const final = { opacity: 1, x: 0, y: 0, rotate: 0 }
  if (reduceMotion) return { ...entrances.straw, initial: false, animate: final, transition: { duration: 0 } }
  return {
    style: entrances.straw.style,
    transformTemplate,
    initial: { opacity: 0, x: 18 * unit, y: -70 * unit, rotate: 18 },
    animate: { opacity: [0, 0, 1, 1, 1], x: [18 * unit, 18 * unit, -unit, 0, 0], y: [-70 * unit, -70 * unit, 3 * unit, -2 * unit, 0], rotate: [18, 18, -3, 1, 0] },
    transition: { duration: .68, times: [0, .1, .72, .9, 1], ease: ['linear', 'easeOut', 'easeInOut', 'easeInOut'], repeat: 0 },
  }
}
