import type { CSSProperties } from 'react'
import type { MotionProps, Transition } from 'motion/react'

// Geometry is based on the user's Figma hero, frame 0:4.
// Lemon entrances and ambient motion start alongside the headline reveal.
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
export const HERO_REVEAL_DELAY = .17
export const HERO_STRAW_REPLAY = { periodMs: 2630, delayMs: 2720 }
const entranceDuration = HERO_ENTRANCE_MS / 1000
const lemonTransition: Transition = { duration: 1.35, delay: HERO_REVEAL_DELAY, ease: [.22, 1, .36, 1] }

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
    initial: { opacity: 0, rotate: -30, x: -180, y: 60 },
    animate: { opacity: 1, rotate: 0, x: 0, y: 0 },
    transition: lemonTransition,
    transformTemplate,
  },
  lemonFace: {
    style: { transformOrigin: '0 0', transform: 'var(--motion-layout-transform, translate(0px)) translate(calc(var(--motion-origin-x, 0) * 1%), calc(var(--motion-origin-y, 0) * 1%)) var(--motion-design-transform-inverse, matrix(0.55909, -0.829107, 0.829107, 0.55909, 0, 0)) translate(calc(var(--motion-translate-x, 0) * 1px), calc(var(--motion-translate-y, 0) * 1px)) rotate(calc(var(--motion-rotate, 0) * 1rad)) var(--motion-design-transform, matrix(0.55909, 0.829107, -0.829107, 0.55909, 0, 0)) translate(calc(var(--motion-origin-x, 0) * -1%), calc(var(--motion-origin-y, 0) * -1%))' },
    initial: { '--motion-origin-x': 50, '--motion-origin-y': 50, '--motion-rotate': .5, '--motion-translate-x': 180, '--motion-translate-y': -45, opacity: 0 },
    animate: { '--motion-rotate': 0, '--motion-translate-x': 0, '--motion-translate-y': 0, opacity: 1 },
    transition: lemonTransition,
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
    initial: { '--motion-origin-x': 50, '--motion-origin-y': 50, '--motion-rotate': -.5, '--motion-translate-x': -100, '--motion-translate-y': -70, opacity: 0 },
    animate: { '--motion-rotate': 0, '--motion-translate-x': 0, '--motion-translate-y': 0, opacity: 1 },
    transition: lemonTransition,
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
    initial: { '--motion-origin-x': 50, '--motion-origin-y': 50, '--motion-rotate': .25, '--motion-translate-x': 120, '--motion-translate-y': -70, opacity: 0 },
    animate: { '--motion-rotate': 0, '--motion-translate-x': 0, '--motion-translate-y': 0, opacity: 1 },
    transition: lemonTransition,
  },
}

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
    ? { duration: .40566, stagger: .22717 }
    : { duration: .461538, stagger: .258462 }
  const order = Math.abs(index - (word.length - 1) / 2)
  const initial = { opacity: 0, y: 30 * unit, rotate: -7, scale: .86 }
  const final = { opacity: 1, y: 0, rotate: 0, scale: 1 }
  return {
    initial: reduceMotion ? false : initial,
    animate: reduceMotion || ready ? final : initial,
    transition: reduceMotion || !ready ? { duration: 0 } : { duration: timing.duration / 2, delay: HERO_REVEAL_DELAY + order * timing.stagger / 2, ease: [0, 0, .58, 1] },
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
