export type ConfettiParticle = {
  x: number; y: number; vx: number; vy: number; gravity: number; airDrag: number; horizontalDrag: number
  size: number; leaf: boolean; sprite: number; delay: number
  angle: number; spin: number; phase: number; sway: number; wind: number; frequency: number
}

export const CONFETTI_DURATION = 5.3

export function createConfetti(width: number, height: number, seed = 42): ConfettiParticle[] {
  let state = seed >>> 0
  const random = () => { state = (Math.imul(state, 1664525) + 1013904223) >>> 0; return state / 4294967296 }
  const unit = Math.max(.8, Math.min(1.2, width / 390))
  return Array.from({ length: 64 }, (_, index) => {
    const left = index % 2 === 0
    const row = Math.floor(index / 2) % 8
    const lane = Math.floor(index / 16)
    const leaf = (row + lane) % 2 === 0
    const direction = left ? 1 : -1
    const size = (leaf ? 20 + random() * 10 : 34 + random() * 14) * unit
    const horizontalDrag = 1.35 + random() * .5
    const depth = (lane + .5 + (random() - .5) * .45) / 4
    return {
      x: left ? -size : width + size,
      y: height * (row + .15 + random() * .7) / 8,
      vx: direction * (width * depth + size) * horizontalDrag,
      vy: -height * (.24 + random() * .24),
      gravity: height * (leaf ? .44 + random() * .18 : .72 + random() * .25),
      airDrag: leaf ? 1 + random() * .15 : .35 + random() * .25,
      horizontalDrag,
      size, leaf, sprite: leaf ? 3 : Math.floor(random() * 3),
      delay: lane * .1 + row % 3 * .04 + random() * .07,
      angle: (random() - .5) * (leaf ? Math.PI : 1.1),
      spin: (random() < .5 ? -1 : 1) * (leaf ? .45 + random() * .45 : .22 + random() * .3),
      phase: random() * Math.PI * 2,
      sway: (leaf ? 8 + random() * 6 : 3 + random() * 3) * unit,
      wind: (random() - .35) * width * .035,
      frequency: 2 + random() * 2,
    }
  })
}

export function confettiPose(particle: ConfettiParticle, time: number) {
  const age = time - particle.delay
  if (age < 0 || age > 4.8) return null
  const drag = particle.horizontalDrag
  const terminalVelocity = particle.gravity / particle.airDrag
  const flutter = Math.sin(age * particle.frequency + particle.phase) - Math.sin(particle.phase)
  return {
    x: particle.x + particle.vx * (1 - Math.exp(-drag * age)) / drag + particle.wind * age + flutter * particle.sway * (1 - Math.exp(-age * 3)),
    y: particle.y + terminalVelocity * age + (particle.vy - terminalVelocity) * (1 - Math.exp(-particle.airDrag * age)) / particle.airDrag,
    angle: particle.angle + particle.spin * age + flutter * (particle.leaf ? .15 : .06),
    flip: particle.leaf ? .94 + Math.sin(age * particle.frequency + particle.phase) * .06 : 1,
    opacity: Math.min(1, age / .07),
  }
}

export function prepareConfettiSprites() {
  const sprites = ['#ffe250', '#ffec70', '#ffd53d'].map((color, index) => {
    const canvas = document.createElement('canvas')
    canvas.width = 64; canvas.height = 48
    const ctx = canvas.getContext('2d')!
    ctx.translate(32, 24); ctx.rotate(-.35)
    ctx.fillStyle = color
    ctx.beginPath()
    ctx.moveTo(-28, 0)
    ctx.bezierCurveTo(-20, -3, -24, -17, 0, -17)
    ctx.bezierCurveTo(24, -17, 20, -3, 28, 0)
    ctx.bezierCurveTo(20, 3, 24, 17, 0, 17)
    ctx.bezierCurveTo(-24, 17, -20, 3, -28, 0)
    ctx.fill()
    ctx.fillStyle = '#63b94a'
    ctx.beginPath(); ctx.moveTo(12, -11)
    ctx.bezierCurveTo(13, -24, 25, -24, 29, -21)
    ctx.bezierCurveTo(26, -12, 20, -10, 12, -11); ctx.fill()
    ctx.strokeStyle = '#fff7b4'; ctx.lineWidth = 3; ctx.lineCap = 'round'
    ctx.beginPath(); ctx.moveTo(-15, -5); ctx.quadraticCurveTo(-5, -12, 7, -10); ctx.stroke()
    if (index === 1) {
      ctx.fillStyle = '#27362c'
      ctx.beginPath(); ctx.arc(-4, 0, 1.6, 0, Math.PI * 2); ctx.arc(4, 0, 1.6, 0, Math.PI * 2); ctx.fill()
      ctx.strokeStyle = '#27362c'; ctx.lineWidth = 1.5
      ctx.beginPath(); ctx.arc(0, 3, 4, 0, Math.PI); ctx.stroke()
    }
    return canvas
  })
  const leaf = document.createElement('canvas')
  leaf.width = 48; leaf.height = 32
  const ctx = leaf.getContext('2d')!
  ctx.beginPath()
  ctx.moveTo(1, 28)
  ctx.bezierCurveTo(5, 2, 28, 0, 47, 1)
  ctx.bezierCurveTo(44, 24, 22, 32, 1, 28)
  ctx.fillStyle = '#8bbe5a'; ctx.fill()
  ctx.strokeStyle = '#e7f3b5'; ctx.lineWidth = 1.8; ctx.lineCap = 'round'
  ctx.beginPath(); ctx.moveTo(5, 26); ctx.quadraticCurveTo(24, 15, 43, 5); ctx.stroke()
  sprites.push(leaf)
  return sprites
}

export function drawConfetti(ctx: CanvasRenderingContext2D, particles: ConfettiParticle[], sprites: CanvasImageSource[], time: number, width: number, height: number) {
  ctx.clearRect(0, 0, width, height)
  for (const particle of particles) {
    const pose = confettiPose(particle, time)
    if (!pose || pose.y > height + particle.size || pose.x < -particle.size * 2 || pose.x > width + particle.size * 2) continue
    ctx.save()
    ctx.globalAlpha = Math.max(0, pose.opacity)
    ctx.translate(pose.x, pose.y)
    ctx.rotate(pose.angle)
    ctx.scale(pose.flip, 1)
    const h = particle.size / (particle.leaf ? 1.5 : 4 / 3)
    ctx.drawImage(sprites[particle.sprite]!, -particle.size / 2, -h / 2, particle.size, h)
    ctx.restore()
  }
}
