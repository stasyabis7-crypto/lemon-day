export type ConfettiParticle = {
  x: number; y: number; vx: number; vy: number; gravity: number
  size: number; leaf: boolean; sprite: number; delay: number
  angle: number; spin: number; phase: number; sway: number; wind: number
}

export const CONFETTI_DURATION = 3.2

export function createConfetti(width: number, height: number, seed = 42): ConfettiParticle[] {
  let state = seed >>> 0
  const random = () => { state = (Math.imul(state, 1664525) + 1013904223) >>> 0; return state / 4294967296 }
  const unit = Math.max(.8, Math.min(1.2, width / 390))
  return Array.from({ length: 72 }, (_, index) => {
    const source = index % 5
    const leaf = random() < .6
    const side = source < 2
    const direction = source === 0 ? 1 : -1
    const size = (leaf ? 9 + random() * 6 : 15 + random() * 8) * unit
    return {
      x: side ? (source === 0 ? -size : width + size) : random() * width,
      y: side ? height * (.16 + random() * .14) : -size - random() * height * .09,
      vx: side ? direction * width * (.9 + random() * .6) : (random() - .5) * width * .2,
      vy: side ? -height * (.18 + random() * .12) : 30 + random() * 60,
      gravity: height * (side ? .9 : .65),
      size, leaf, sprite: leaf ? 3 : Math.floor(random() * 3),
      delay: random() * .24,
      angle: random() * Math.PI * 2,
      spin: (random() < .5 ? -1 : 1) * (.5 + random() * .9),
      phase: random() * Math.PI * 2,
      sway: (leaf ? 4 : 2.5) * unit,
      wind: (random() - .5) * width * .025,
    }
  })
}

export function confettiPose(particle: ConfettiParticle, time: number) {
  const age = time - particle.delay
  if (age < 0 || age > 3) return null
  const drag = 2.4
  return {
    x: particle.x + particle.vx * (1 - Math.exp(-drag * age)) / drag + particle.wind * age + Math.sin(age * 6 + particle.phase) * particle.sway * Math.min(1, age * 4),
    y: particle.y + particle.vy * age + particle.gravity * age * age / 2,
    angle: particle.angle + particle.spin * age + Math.sin(age * 7 + particle.phase) * (particle.leaf ? .25 : .12),
    flip: particle.leaf ? .65 + Math.sin(age * 8 + particle.phase) * .35 : .9 + Math.sin(age * 6 + particle.phase) * .1,
    opacity: Math.min(1, age / .08, (3 - age) / .2),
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
