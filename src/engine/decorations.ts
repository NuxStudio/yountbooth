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
  'chrome-sparkles'(c, s) {
    const chrome = c.createLinearGradient(-s, -s, s, s)
    chrome.addColorStop(0, '#ffffff'); chrome.addColorStop(.35, '#aeb3ba'); chrome.addColorStop(.58, '#fdfdfd'); chrome.addColorStop(.78, '#3d4148'); chrome.addColorStop(1, '#dfe3e8')
    c.fillStyle = chrome
    const drawSpark = (x: number, y: number, a: number) => {
      c.save(); c.translate(x, y); c.scale(a, a)
      c.beginPath(); c.moveTo(0,-1); c.quadraticCurveTo(.1,0,1,0); c.quadraticCurveTo(.1,0,0,1); c.quadraticCurveTo(-.1,0,-1,0); c.quadraticCurveTo(-.1,0,0,-1); c.fill()
      c.restore()
    }
    drawSpark(0, 0, s); drawSpark(-s*.9, s*.55, s*.42)
  },
  'chrome-star'(c, s) {
    const chrome = c.createLinearGradient(-s, -s, s, s)
    chrome.addColorStop(0, '#fff'); chrome.addColorStop(.28, '#777d85'); chrome.addColorStop(.48, '#f8f8f8'); chrome.addColorStop(.68, '#111318'); chrome.addColorStop(1, '#bfc4ca')
    c.fillStyle = chrome
    c.beginPath()
    for (let i = 0; i < 10; i++) { const r = i % 2 === 0 ? s : s * .42; const a = i * Math.PI / 5 - Math.PI / 2; c.lineTo(Math.cos(a)*r, Math.sin(a)*r) }
    c.closePath(); c.fill()
  },
  'star-glasses'(c, s) {
    c.fillStyle = '#121416'; c.strokeStyle = '#050505'; c.lineWidth = Math.max(2, s*.12)
    c.beginPath(); c.roundRect(-s*.82,-s*.28,s*.72,s*.56,s*.12); c.roundRect(s*.1,-s*.28,s*.72,s*.56,s*.12); c.fill(); c.stroke()
    c.strokeStyle='#121416'; c.beginPath(); c.moveTo(-s*.1,0); c.lineTo(s*.1,0); c.moveTo(-s*.82,-s*.18); c.lineTo(-s*1.05,-s*.26); c.moveTo(s*.82,-s*.18); c.lineTo(s*1.05,-s*.26); c.stroke()
    c.fillStyle='#ffd21c'; c.strokeStyle='#c48500'; c.lineWidth=Math.max(1,s*.08)
    c.beginPath(); c.moveTo(s*.72,-s*.1); c.lineTo(s*.91,-s*.1); c.lineTo(s*.91,-s*.28); c.lineTo(s*1.08,-s*.28); c.lineTo(s*1.08,-s*.1); c.lineTo(s*1.22,-s*.1); c.lineTo(s*1.22,s*.08); c.lineTo(s*1.08,s*.08); c.lineTo(s*1.08,s*.25); c.lineTo(s*.91,s*.25); c.lineTo(s*.91,s*.08); c.lineTo(s*.72,s*.08); c.closePath(); c.fill(); c.stroke()
  },
  mustache(c, s) {
    c.fillStyle='#111018'; c.beginPath()
    c.moveTo(0,s*.05); c.bezierCurveTo(-s*.35,-s*.7,-s*.9,-s*.48,-s*.95,-s*.05); c.bezierCurveTo(-s*.98,s*.28,-s*.6,s*.48,-s*.25,s*.15); c.bezierCurveTo(-s*.12,s*.02,0,s*.05,0,s*.05); c.bezierCurveTo(s*.12,s*.02,s*.25,s*.15,s*.25,s*.15); c.bezierCurveTo(s*.6,s*.48,s*.98,s*.28,s*.95,-s*.05); c.bezierCurveTo(s*.9,-s*.48,s*.35,-s*.7,0,s*.05); c.fill()
  },
  cherries(c, s) {
    c.strokeStyle='#53651f'; c.lineWidth=Math.max(2,s*.08); c.beginPath(); c.moveTo(-s*.25,s*.15); c.quadraticCurveTo(0,-s*.75,s*.35,-s*.85); c.moveTo(s*.35,s*.15); c.quadraticCurveTo(s*.38,-s*.3,s*.35,-s*.85); c.stroke()
    c.fillStyle='#b90f32'; c.strokeStyle='#ed9aa9'; c.lineWidth=Math.max(1,s*.05)
    for (const x of [-s*.48,s*.48]) { c.beginPath(); c.arc(x,s*.42,s*.48,0,Math.PI*2); c.fill(); c.stroke(); c.fillStyle='#fff'; c.globalAlpha=.7; c.beginPath(); c.arc(x-s*.16,s*.22,s*.08,0,Math.PI*2); c.fill(); c.globalAlpha=1; c.fillStyle='#b90f32' }
  },
  'pixel-star'(c, s) {
    c.fillStyle='#c47b00'; c.beginPath(); c.rect(-s*.72,-s*.12,s*1.44,s*.24); c.rect(-s*.12,-s*.72,s*.24,s*1.44); c.rect(-s*.48,-s*.48,s*.96,s*.96); c.fill()
    c.fillStyle='#ffd21c'; c.beginPath(); c.moveTo(0,-s*.72); c.lineTo(s*.72,0); c.lineTo(0,s*.72); c.lineTo(-s*.72,0); c.closePath(); c.fill()
    c.fillStyle='#fff7a6'; c.beginPath(); c.moveTo(0,-s*.55); c.lineTo(s*.18,-s*.18); c.lineTo(0,s*.12); c.lineTo(-s*.18,-s*.18); c.closePath(); c.fill()
    c.fillStyle='#111'; c.fillRect(-s*.24,-s*.12,s*.12,s*.32); c.fillRect(s*.12,-s*.12,s*.12,s*.32)
  },
  'chrome-orbit'(c, s) {
    c.save(); c.scale(1,.42); c.strokeStyle='#bfc4ca'; c.lineWidth=Math.max(2,s*.12); c.beginPath(); c.ellipse(0,0,s,s*.9,0,0,Math.PI*2); c.stroke(); c.strokeStyle='#4b5057'; c.lineWidth=Math.max(1,s*.05); c.beginPath(); c.ellipse(0,0,s*.82,s*.7,0,0,Math.PI*2); c.stroke(); c.restore()
    c.fillStyle='#e5e7ea'; c.beginPath(); c.moveTo(s*.75,-s*.35); c.lineTo(s*.52,s*.35); c.lineTo(s*.92,s*.1); c.lineTo(s*.75,-s*.35); c.fill()
  },
  'pixel-bow'(c, s) {
    c.fillStyle='#b32d62'; c.fillRect(-s*.18,-s*.16,s*.36,s*.32)
    c.fillStyle='#ff80b5';
    c.fillRect(-s*.9,-s*.55,s*.58,s*.28); c.fillRect(-s*.72,-s*.78,s*.42,s*.23); c.fillRect(-s*.9,-s*.27,s*.72,s*.28); c.fillRect(-s*.72,-s*.05,s*.54,s*.24); c.fillRect(-s*.62,s*.19,s*.38,s*.24)
    c.fillRect(s*.32,-s*.55,s*.58,s*.28); c.fillRect(s*.3,-s*.78,s*.42,s*.23); c.fillRect(s*.18,-s*.27,s*.72,s*.28); c.fillRect(s*.18,-s*.05,s*.54,s*.24); c.fillRect(s*.24,s*.19,s*.38,s*.24)
    c.fillStyle='#d94b84'; c.fillRect(-s*.52,s*.42,s*.34,s*.32); c.fillRect(s*.18,s*.42,s*.34,s*.32)
  },
}
