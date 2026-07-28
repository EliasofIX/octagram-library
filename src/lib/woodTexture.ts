import * as THREE from 'three'

/** Procedural walnut-grain canvas texture for shelf rails. */
export function createWoodTexture(seed = 42): THREE.CanvasTexture {
  const size = 512
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')!

  const base = ctx.createLinearGradient(0, 0, size, size * 0.15)
  base.addColorStop(0, '#6b4228')
  base.addColorStop(0.35, '#8a5a35')
  base.addColorStop(0.7, '#a87242')
  base.addColorStop(1, '#7a4e2e')
  ctx.fillStyle = base
  ctx.fillRect(0, 0, size, size)

  let s = seed
  const rand = () => {
    s = (s * 16807) % 2147483647
    return (s - 1) / 2147483646
  }

  for (let i = 0; i < 90; i++) {
    const y = rand() * size
    const amp = 4 + rand() * 14
    ctx.beginPath()
    ctx.moveTo(0, y)
    for (let x = 0; x <= size; x += 8) {
      const wobble = Math.sin(x * 0.02 + i) * amp + (rand() - 0.5) * 3
      ctx.lineTo(x, y + wobble)
    }
    ctx.strokeStyle = `rgba(${60 + rand() * 50}, ${30 + rand() * 25}, ${12 + rand() * 18}, ${0.1 + rand() * 0.22})`
    ctx.lineWidth = 1 + rand() * 2.5
    ctx.stroke()
  }

  for (let i = 0; i < 40; i++) {
    const x = rand() * size
    const y = rand() * size
    const r = 2 + rand() * 8
    ctx.fillStyle = `rgba(40, 20, 8, ${0.06 + rand() * 0.14})`
    ctx.beginPath()
    ctx.ellipse(x, y, r * 0.4, r, rand() * Math.PI, 0, Math.PI * 2)
    ctx.fill()
  }

  const tex = new THREE.CanvasTexture(canvas)
  tex.wrapS = THREE.RepeatWrapping
  tex.wrapT = THREE.RepeatWrapping
  tex.anisotropy = 8
  tex.colorSpace = THREE.SRGBColorSpace
  return tex
}
