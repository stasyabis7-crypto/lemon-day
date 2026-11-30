import { useInView, useReducedMotion } from 'motion/react'
import type { MotionProps } from 'motion/react'
import type { RefObject } from 'react'

const ease = [0, 0, .58, 1] as const
const viewport = { once: true, amount: .16 }

export function useBlockReveal(delay = 0): MotionProps {
  const reduce = useReducedMotion()
  return {
    initial: reduce ? false : { opacity: 0, y: 30, rotate: -3, scale: .96 },
    whileInView: { opacity: 1, y: 0, rotate: 0, scale: 1 },
    viewport,
    transition: { duration: .6, delay: reduce ? 0 : delay, ease },
  }
}

export function useRecipeRoll(direction: number, ref: RefObject<HTMLDivElement | null>): MotionProps {
  const reduce = useReducedMotion()
  const seen = useInView(ref, { once: true, amount: .12 })
  const hidden = { opacity: 0, x: `${direction * 65}vw`, y: 75, rotate: direction * 65 }
  return {
    initial: reduce ? false : hidden,
    animate: seen || reduce ? { opacity: 1, x: 0, y: 0, rotate: 0 } : hidden,
    transition: { duration: 1.05, ease: [.18, .75, .2, 1] },
  }
}
