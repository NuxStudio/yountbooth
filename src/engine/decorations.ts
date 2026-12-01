import type { DecoKind } from '../types/template.ts'

type Ctx = CanvasRenderingContext2D
type Drawer = (c: Ctx, s: number, fill: string, detail: string) => void

const eyes = (c: Ctx, x: number, y: number, r: number, color: string) => {
  c.fillStyle = color
  for (const dx of [-x, x]) {
    c.beginPath()
    c.arc(dx, y, r, 0, Math.PI * 2)
    c.fill()
  }
}

export const drawers: Record<DecoKind, Drawer> = {
  heart(c, s, fill) {
    c.fillStyle = fill
    c.beginPath()
    c.moveTo(0, s)
    c.bezierCurveTo(-s * 1.6, -s * 0.1, -s * 0.7, -s * 1.2, 0, -s * 0.4)
    c.bezierCurveTo(s * 0.7, -s * 1.2, s * 1.6, -s * 0.1, 0, s)
    c.fill()
  },
  star(c, s, fill) {
    c.fillStyle = fill
    c.beginPath()
    for (let i = 0; i < 10; i++) {
      const r = i % 2 === 0 ? s : s * 0.45
      const a = (Math.PI / 5) * i - Math.PI / 2
      c.lineTo(Math.cos(a) * r, Math.sin(a) * r)
    }
    c.closePath()
    c.fill()
  },
  flower(c, s, fill, detail) {
    c.fillStyle = fill
    for (let i = 0; i < 5; i++) {
      const a = (Math.PI * 2 * i) / 5
      c.beginPath()
      c.arc(Math.cos(a) * s * 0.55, Math.sin(a) * s * 0.55, s * 0.42, 0, Math.PI * 2)
      c.fill()
    }
    c.fillStyle = detail
    c.beginPath()
    c.arc(0, 0, s * 0.28, 0, Math.PI * 2)
    c.fill()
  },
  bow(c, s, fill, detail) {
    c.fillStyle = fill
    c.beginPath()
    c.moveTo(0, 0)
    c.lineTo(-s, -s * 0.6)
    c.lineTo(-s, s * 0.6)
    c.closePath()
    c.moveTo(0, 0)
    c.lineTo(s, -s * 0.6)
    c.lineTo(s, s * 0.6)
    c.closePath()
    c.fill()
    c.fillStyle = detail
    c.beginPath()
    c.arc(0, 0, s * 0.25, 0, Math.PI * 2)
    c.fill()
  },
  bunny(c, s, fill, detail) {
    c.fillStyle = fill
    for (const dx of [-s * 0.28, s * 0.28]) {
      c.beginPath()
      c.ellipse(dx, -s * 0.6, s * 0.2, s * 0.55, 0, 0, Math.PI * 2)
      c.fill()
    }
    c.beginPath()
    c.arc(0, s * 0.2, s * 0.62, 0, Math.PI * 2)
    c.fill()
    eyes(c, s * 0.22, s * 0.1, s * 0.07, detail)
    c.beginPath()
    c.arc(0, s * 0.3, s * 0.06, 0, Math.PI * 2)
    c.fill()
  },
  bear(c, s, fill, detail) {
    c.fillStyle = fill
    for (const dx of [-s * 0.5, s * 0.5]) {
      c.beginPath()
      c.arc(dx, -s * 0.4, s * 0.26, 0, Math.PI * 2)
      c.fill()
    }
    c.beginPath()
    c.arc(0, s * 0.1, s * 0.65, 0, Math.PI * 2)
    c.fill()
    eyes(c, s * 0.24, 0, s * 0.07, detail)
    c.beginPath()
    c.ellipse(0, s * 0.32, s * 0.2, s * 0.15, 0, 0, Math.PI * 2)
    c.fill()
    c.fillStyle = detail
    c.beginPath()
    c.arc(0, s * 0.28, s * 0.06, 0, Math.PI * 2)
    c.fill()
  },
  sparkle(c, s, fill) {
    c.fillStyle = fill
    c.beginPath()
    c.moveTo(0, -s)
    c.quadraticCurveTo(0, 0, s, 0)
    c.quadraticCurveTo(0, 0, 0, s)
    c.quadraticCurveTo(0, 0, -s, 0)
    c.quadraticCurveTo(0, 0, 0, -s)
    c.fill()
  },
  cloud(c, s, fill) {
    c.fillStyle = fill
    c.beginPath()
    c.arc(-s * 0.5, s * 0.1, s * 0.4, 0, Math.PI * 2)
    c.arc(0, -s * 0.15, s * 0.5, 0, Math.PI * 2)
    c.arc(s * 0.5, s * 0.1, s * 0.4, 0, Math.PI * 2)
    c.fill()
    c.fillRect(-s * 0.5, s * 0.1, s, s * 0.4)
  },
  candy(c, s, fill, detail) {
    c.fillStyle = fill
    c.beginPath()
    c.moveTo(-s * 0.5, 0)
    c.lineTo(-s, -s * 0.4)
    c.lineTo(-s, s * 0.4)
    c.closePath()
    c.moveTo(s * 0.5, 0)
    c.lineTo(s, -s * 0.4)
    c.lineTo(s, s * 0.4)
    c.closePath()
    c.fill()
    c.beginPath()
    c.arc(0, 0, s * 0.55, 0, Math.PI * 2)
    c.fill()
    c.strokeStyle = detail
    c.lineWidth = Math.max(2, s * 0.12)
    c.beginPath()
    c.arc(0, 0, s * 0.3, 0.5, 4.2)
    c.stroke()
  },
  leaf(c, s, fill, detail) {
    c.fillStyle = fill
    c.beginPath()
    c.ellipse(0, 0, s * 0.45, s, 0.6, 0, Math.PI * 2)
    c.fill()
    c.strokeStyle = detail
    c.lineWidth = 1.5
    c.beginPath()
    c.moveTo(-s * 0.5, s * 0.8)
    c.lineTo(s * 0.5, -s * 0.8)
    c.stroke()
  },
  doodle(c, s, fill) {
    c.strokeStyle = fill
    c.lineWidth = Math.max(2.5, s * 0.14)
    c.lineCap = 'round'
    c.lineJoin = 'round'
    c.beginPath()
    c.moveTo(-s, 0)
    c.bezierCurveTo(-s * 0.7, -s * 0.9, -s * 0.3, -s * 0.9, 0, 0)
    c.bezierCurveTo(s * 0.3, s * 0.9, s * 0.7, s * 0.9, s, 0)
    c.stroke()
  },
  smiley(c, s, fill, detail) {
    c.fillStyle = fill
    c.beginPath()
    c.arc(0, 0, s * 0.8, 0, Math.PI * 2)
    c.fill()
    eyes(c, s * 0.28, -s * 0.15, s * 0.08, detail)
    c.strokeStyle = detail
    c.lineWidth = Math.max(2, s * 0.1)
    c.lineCap = 'round'
    c.beginPath()
    c.arc(0, s * 0.05, s * 0.4, 0.2, Math.PI - 0.2)
    c.stroke()
  },
}
