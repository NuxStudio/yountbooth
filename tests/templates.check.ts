import { allTemplates } from '../src/templates/index.ts'
import { computeGeometry, renderStrip } from '../src/engine/canvasRenderer.ts'

console.log('jumlah template:', allTemplates.length)
const combos = new Set(allTemplates.map(t => [t.layout,t.border,t.pattern,t.font,t.deco.join('+'),t.titlePos].join('|')))
console.log('kombinasi struktur unik:', combos.size)

// canvas palsu yang mencatat semua pemanggilan
const calls: Record<string, number> = {}
const ctx: any = new Proxy({}, {
  get: (_t, k: string) => {
    if (k === 'measureText') return (s: string) => ({ width: s.length * 14 })
    return (..._a: unknown[]) => { calls[k] = (calls[k] ?? 0) + 1 }
  },
  set: () => true,
})
for (const t of allTemplates) {
  for (const n of [2, 3, 4, 6]) {
    const canvas: any = { getContext: () => ctx, width: 0, height: 0 }
    renderStrip(canvas, t, { count: n, scale: 0.5, footerText: '27 Nov 2026' })
    const g = computeGeometry(t, n)
    if (g.frames.length !== n) throw new Error(t.id + ' frame count salah')
    for (const f of g.frames) if (f.x < 0 || f.x + f.w > g.width || f.y + f.h > g.height) throw new Error(t.id + ' frame keluar canvas')
  }
}
console.log('render 48 template x 4 jumlah foto: OK')
