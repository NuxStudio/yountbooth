import { useDeferredValue, useEffect, useMemo, useRef, useState, type PointerEvent as RPointerEvent } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { ArrowLeft, Download, RotateCw, Save, Trash2, Type } from 'lucide-react'
import { computeGeometry, loadTemplateFonts, loadOverlayImages, loadStripBackground, renderStrip } from '@/engine/canvasRenderer'
import { DEFAULT_ADJUST, DEFAULT_CROP, LOOKS, processPhoto, type Adjust, type CropEdit, type LookKey } from '@/engine/filterEngine'
import { downloadBlob, exportStrip, type ExportFormat } from '@/engine/exportImage'
import { usePhotoSession } from '@/contexts/SessionContext'
import { useSelectedTemplate } from '@/contexts/TemplateContext'
import { useAuth } from '@/contexts/AuthContext'
import { saveStrip } from '@/services/photo.service'
import { allTemplates, getTemplate } from '@/templates'
import { type BorderStyle, type FontKey, type Overlay, type Pattern, type TemplateConfig } from '@/types/template'
import type { PhotoSource } from '@/engine/canvasRenderer'
import TemplateCanvas from '@/components/templates/TemplateCanvas'

type Tab = 'look' | 'adjust' | 'frame' | 'background' | 'stickers' | 'photo'
const TABS: { key: Tab; label: string }[] = [
  { key: 'look', label: 'Look' }, { key: 'adjust', label: 'Adjust' }, { key: 'frame', label: 'Frame' },
  { key: 'background', label: 'Background' }, { key: 'stickers', label: 'Stickers & text' }, { key: 'photo', label: 'Crop' },
]
const IMAGE_STICKERS = [
  'https://files.catbox.moe/509tuc.jpg',
  'https://files.catbox.moe/h6axmb.jpg',
  'https://files.catbox.moe/1fzg88.jpg',
  'https://files.catbox.moe/zyw3k7.jpg',
  'https://files.catbox.moe/ihbud8.jpg',
  'https://files.catbox.moe/22kk2s.jpg',
  'https://files.catbox.moe/f9wklv.jpg',
  'https://files.catbox.moe/36bv6d.jpg',
  'https://files.catbox.moe/7my9j2.jpg',
  'https://files.catbox.moe/dby4z9.jpg',
  'https://files.catbox.moe/epb4af.jpg',
  'https://files.catbox.moe/z21pa8.jpg',
  'https://files.catbox.moe/zhc8xw.jpg',
  'https://files.catbox.moe/hoj1ba.jpg',
  'https://files.catbox.moe/ascnkp.jpg',
  'https://files.catbox.moe/l0hpne.jpg',
  'https://files.catbox.moe/3mzdp3.jpg',
  'https://files.catbox.moe/ksf3ly.jpg',
  'https://files.catbox.moe/e1kdom.jpg',
  'https://files.catbox.moe/4xo12e.jpg',
  'https://files.catbox.moe/iqcarc.jpg',
  'https://files.catbox.moe/siwg1r.jpg',
  'https://files.catbox.moe/8zavx5.jpg',
  'https://files.catbox.moe/4qrw8d.jpg',
  'https://files.catbox.moe/b4ou1x.jpg',
  'https://files.catbox.moe/1l9gj4.jpg',
  'https://files.catbox.moe/dlvolh.jpg',
  'https://files.catbox.moe/lvubwt.jpg',
  'https://files.catbox.moe/c5bnm9.jpg',
  'https://files.catbox.moe/kdm3q1.jpg',
  'https://files.catbox.moe/9vvpak.jpg',
  'https://files.catbox.moe/xvong4.jpg',
  'https://files.catbox.moe/u6cio0.jpg',
  'https://files.catbox.moe/us8ywy.jpg',
  'https://files.catbox.moe/22gbfj.jpg',
  'https://files.catbox.moe/icb3ur.jpg',
  'https://files.catbox.moe/t78ljt.jpg',
  'https://files.catbox.moe/kk32jc.jpg',
]
const STRIP_BACKGROUNDS = [
  'https://files.catbox.moe/d9r4bz.jpg',
  'https://files.catbox.moe/7jb0q0.jpg',
  'https://files.catbox.moe/aoytiw.jpg',
  'https://files.catbox.moe/69so2j.jpg',
  'https://files.catbox.moe/lc7vw3.jpg',
  'https://files.catbox.moe/1m76jl.jpg',
  'https://files.catbox.moe/nxa66i.jpg',
  'https://files.catbox.moe/6gs1tz.jpg',
  'https://files.catbox.moe/biau2q.jpg',
  'https://files.catbox.moe/ljyqck.jpg',
  'https://files.catbox.moe/kaml89.jpg',
  'https://files.catbox.moe/kci3yk.jpg',
]
const BORDERS: BorderStyle[] = ['none', 'solid', 'double', 'dashed', 'dotted', 'scallop', 'film']
const FONTS: { key: FontKey; label: string }[] = [
  { key: 'display', label: 'Playfair' }, { key: 'script', label: 'Cormorant script' }, { key: 'body', label: 'DM Sans' },
  { key: 'type', label: 'Typewriter' }, { key: 'impact', label: 'Impact' }, { key: 'hand', label: 'Handwritten' },
]
const PATTERNS: Pattern[] = ['none', 'dots', 'stripes', 'checker', 'grid', 'halftone', 'lines']

interface Overrides {
  bg?: string; accent?: string; ink?: string
  stripBackground?: string
  border?: BorderStyle; font?: FontKey; pattern?: Pattern
  gap?: number; margin?: number; radius?: number; decoCount?: number
  title?: string; caption?: string
}

const PREVIEW_SCALE = 0.6
let uid = 0

function Slider({ label, value, min, max, step = 1, onChange }: { label: string; value: number; min: number; max: number; step?: number; onChange: (v: number) => void }) {
  return (
    <label className="slider">
      <span>{label}<em>{Math.round(value * 10) / 10}</em></span>
      <input type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} />
    </label>
  )
}

export default function PhotoEditor() {
  const navigate = useNavigate()
  const { photos: sessionPhotos, footer: sessionFooter, restoring } = usePhotoSession()
  const { selected, select } = useSelectedTemplate()
  const { user, isAnonymous, configured } = useAuth()
  const base: TemplateConfig = selected ?? getTemplate('seoul-diary')!

  const location = useLocation()
  const editorNavigation = location.state as { photos?: PhotoSource[]; footer?: string; backTo?: string; restoreRealtimeResult?: boolean; restoreLdrResult?: boolean } | null
  const navigationPhotos = editorNavigation?.photos
  const navigationFooter = editorNavigation?.footer
  const backTo = editorNavigation?.backTo

  const returnToBooth = () => {
    if (!backTo) { navigate(-1); return }
    navigate(backTo, {
      state: {
        restoreRealtimeResult: editorNavigation?.restoreRealtimeResult,
        restoreLdrResult: editorNavigation?.restoreLdrResult,
      },
    })
  }

  const photos = navigationPhotos?.length ? navigationPhotos : sessionPhotos
  const footer = navigationFooter ?? sessionFooter

  const [tab, setTab] = useState<Tab>('look')
  const [adjust, setAdjust] = useState<Adjust>(DEFAULT_ADJUST)
  const [crops, setCrops] = useState<CropEdit[]>(() => photos.map(() => ({ ...DEFAULT_CROP })))
  const [cropIndex, setCropIndex] = useState(0)
  const [ov, setOv] = useState<Overrides>({})
  const [overlays, setOverlays] = useState<Overlay[]>([])
  const [selId, setSelId] = useState<string | null>(null)
  const [textDraft, setTextDraft] = useState('')
  const [imageDraft, setImageDraft] = useState('')
  const [name, setName] = useState('')
  const [notice, setNotice] = useState('')
  const [busy, setBusy] = useState(false)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const drag = useRef<{ id: string; dx: number; dy: number } | null>(null)

  const count = photos.length
  const footerText = name.trim() ? `${name.trim()} - ${footer}` : footer
  const deferredAdjust = useDeferredValue(adjust)

  const tpl: TemplateConfig = useMemo(() => {
    const p = base.palette
    return {
      ...base,
      border: ov.border ?? base.border,
      font: ov.font ?? base.font,
      pattern: ov.pattern ?? base.pattern,
      gap: ov.gap ?? base.gap,
      margin: ov.margin ?? base.margin,
      radius: ov.radius ?? base.radius,
      decoCount: ov.decoCount ?? base.decoCount,
      title: ov.title ?? base.title,
      caption: ov.caption ?? base.caption,
      palette: { ...p, bg: ov.bg ?? p.bg, accent: ov.accent ?? p.accent, ink: ov.ink ?? p.ink },
    }
  }, [base, ov])

  const geo = useMemo(() => computeGeometry(tpl, count), [tpl, count])

  const processed = useMemo(() => {
    const pw = geo.frames[0]?.photo.w ?? 400
    const ph = geo.frames[0]?.photo.h ?? 300
    return photos.map((p, i) => processPhoto(p, crops[i] ?? DEFAULT_CROP, pw * PREVIEW_SCALE, ph * PREVIEW_SCALE, deferredAdjust, i + 1))
  }, [photos, crops, deferredAdjust, geo])

  useEffect(() => {
    let cancelled = false
    const draw = () => {
      if (!cancelled && canvasRef.current) renderStrip(canvasRef.current, tpl, { photos: processed, count, footerText, overlays, scale: PREVIEW_SCALE, stripBackground: ov.stripBackground })
    }
    draw()
    void loadTemplateFonts().then(draw)
    void loadOverlayImages(overlays).then(draw)
    void loadStripBackground(ov.stripBackground).then(draw)
    const redraw = () => draw()
    document.addEventListener('yountbooth:overlay-loaded', redraw)
    return () => { cancelled = true; document.removeEventListener('yountbooth:overlay-loaded', redraw) }
  }, [tpl, processed, count, footerText, overlays, ov.stripBackground])

  useEffect(() => {
    setCrops((current) => photos.map((_, i) => current[i] ? { ...current[i] } : { ...DEFAULT_CROP }))
  }, [photos.length])

  if (restoring && !navigationPhotos?.length) {
    return (
      <section className="page-narrow">
        <h1 className="display">Photo Editor</h1>
        <p className="lead">Loading your photo strip…</p>
      </section>
    )
  }

  if (count === 0) {
    return (
      <section className="page-narrow">
        <h1 className="display">Photo Editor</h1>
        <p className="lead">There are no photos to edit yet. Take a strip first, then open it here.</p>
        <Link to="/real-time" className="btn btn-primary">Open Real-Time Booth</Link>
      </section>
    )
  }

  const patchAdjust = (p: Partial<Adjust>) => setAdjust((a) => ({ ...a, ...p }))
  const patchOv = (p: Overrides) => setOv((o) => ({ ...o, ...p }))
  const patchCrop = (p: Partial<CropEdit>) => setCrops((cs) => cs.map((c, i) => (i === cropIndex ? { ...c, ...p } : c)))
  const patchOverlay = (id: string, p: Partial<Overlay>) => setOverlays((os) => os.map((o) => (o.id === id ? { ...o, ...p } : o)))
  const crop = crops[cropIndex] ?? DEFAULT_CROP
  const selOverlay = overlays.find((o) => o.id === selId)

  const addText = () => {
    const t = textDraft.trim()
    if (!t) return
    const o: Overlay = { id: `o${++uid}`, kind: 'text', text: t, x: geo.width / 2, y: geo.height / 2, size: 30, rot: 0, color: tpl.palette.ink }
    setOverlays((os) => [...os, o])
    setSelId(o.id)
    setTextDraft('')
  }
  const addImageSticker = (srcValue = imageDraft) => {
    const src = srcValue.trim()
    if (!src) return
    const o: Overlay = { id: `o${++uid}`, kind: 'image', src, x: geo.width / 2, y: geo.height / 2, size: 80, rot: 0, color: '#ffffff' }
    setOverlays((os) => [...os, o])
    setSelId(o.id)
    setImageDraft('')
  }

  const toStrip = (e: RPointerEvent<HTMLCanvasElement>) => {
    const r = e.currentTarget.getBoundingClientRect()
    return { x: ((e.clientX - r.left) / r.width) * geo.width, y: ((e.clientY - r.top) / r.height) * geo.height }
  }
  const hit = (o: Overlay, x: number, y: number) =>
    o.kind === 'text'
      ? Math.abs(x - o.x) < ((o.text?.length ?? 1) * o.size * 0.32 + 10) && Math.abs(y - o.y) < o.size * 0.75
      : Math.hypot(x - o.x, y - o.y) < Math.max(o.size * 1.2, 24)
  const onDown = (e: RPointerEvent<HTMLCanvasElement>) => {
    const { x, y } = toStrip(e)
    const found = [...overlays].reverse().find((o) => hit(o, x, y))
    if (!found) { setSelId(null); return }
    setSelId(found.id)
    drag.current = { id: found.id, dx: found.x - x, dy: found.y - y }
    e.preventDefault()
    e.currentTarget.setPointerCapture(e.pointerId)
  }
  const onMove = (e: RPointerEvent<HTMLCanvasElement>) => {
    if (!drag.current) return
    e.preventDefault()
    const { x, y } = toStrip(e)
    patchOverlay(drag.current.id, { x: x + drag.current.dx, y: y + drag.current.dy })
  }
  const onUp = () => { drag.current = null }

  const buildBlob = async (format: ExportFormat) => {
    const pw = geo.frames[0].photo.w * 2
    const ph = geo.frames[0].photo.h * 2
    const full = photos.map((p, i) => processPhoto(p, crops[i] ?? DEFAULT_CROP, pw, ph, adjust, i + 1))
    return exportStrip(tpl, full, { count, footerText, format, overlays, scale: 2, stripBackground: ov.stripBackground })
  }
  const download = async (format: ExportFormat) => {
    setBusy(true); setNotice('')
    try { downloadBlob(await buildBlob(format), `yountbooth-${tpl.id}.${format}`) } catch { setNotice('Could not export the image. Try again.') } finally { setBusy(false) }
  }
  const saveToGallery = async () => {
    if (!user) return
    setBusy(true); setNotice('')
    try {
      await saveStrip(user.id, await buildBlob('png'), 'png', tpl.id)
      setNotice('Saved to your private gallery.')
    } catch (e) {
      setNotice(e instanceof Error ? e.message : 'Could not save to your gallery.')
    } finally { setBusy(false) }
  }

  return (
    <section className="editor">
      <button type="button" className="editor-back-btn" onClick={returnToBooth}>
        <ArrowLeft size={18} /> Back to booth
      </button>

      <div className="editor-preview">
        <canvas ref={canvasRef} onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp} className="editor-canvas" aria-label="Photo strip preview. Drag stickers to move them." />
      </div>

      <div className="editor-panel">
        <h1 className="display">Photo Editor</h1>
        <div className="chips tabs" role="tablist">
          {TABS.map((t) => (
            <button key={t.key} type="button" role="tab" aria-selected={tab === t.key} className={`chip ${tab === t.key ? 'is-on' : ''}`} onClick={() => setTab(t.key)}>{t.label}</button>
          ))}
        </div>

        {tab === 'look' && (
          <div className="chips">
            {(Object.keys(LOOKS) as LookKey[]).map((k) => (
              <button key={k} type="button" className={`chip ${adjust.look === k ? 'is-on' : ''}`} aria-pressed={adjust.look === k} onClick={() => patchAdjust({ look: k })}>{LOOKS[k].label}</button>
            ))}
          </div>
        )}

        {tab === 'adjust' && (
          <div className="stack">
            <Slider label="Brightness" value={adjust.brightness} min={-100} max={100} onChange={(v) => patchAdjust({ brightness: v })} />
            <Slider label="Contrast" value={adjust.contrast} min={-100} max={100} onChange={(v) => patchAdjust({ contrast: v })} />
            <Slider label="Saturation" value={adjust.saturation} min={-100} max={100} onChange={(v) => patchAdjust({ saturation: v })} />
            <Slider label="Warmth" value={adjust.warmth} min={-100} max={100} onChange={(v) => patchAdjust({ warmth: v })} />
            <Slider label="Blur" value={adjust.blur} min={0} max={10} step={0.5} onChange={(v) => patchAdjust({ blur: v })} />
            <Slider label="Grain" value={adjust.grain} min={0} max={100} onChange={(v) => patchAdjust({ grain: v })} />
            <Slider label="Vignette" value={adjust.vignette} min={0} max={100} onChange={(v) => patchAdjust({ vignette: v })} />
            <Slider label="Soft glow" value={adjust.glow} min={0} max={100} onChange={(v) => patchAdjust({ glow: v })} />
            <button type="button" className="btn btn-ghost" onClick={() => setAdjust(DEFAULT_ADJUST)}>Reset adjustments</button>
          </div>
        )}

        {tab === 'frame' && (
          <div className="stack">
            <div className="field"><span>Template</span>
              <div className="template-picker" role="listbox" aria-label="Choose a template">
                {allTemplates.map((template) => (
                  <button
                    key={template.id}
                    type="button"
                    role="option"
                    aria-selected={base.id === template.id}
                    aria-label={template.name}
                    className={`template-option ${base.id === template.id ? 'is-on' : ''}`}
                    onClick={() => { select(template.id); setOv({}) }}
                  >
                    <TemplateCanvas template={template} count={count} scale={0.25} />
                  </button>
                ))}
              </div>
            </div>
            <label className="field"><span>Title</span><input type="text" maxLength={40} value={tpl.title} onChange={(e) => patchOv({ title: e.target.value })} /></label>
            <label className="field"><span>Caption</span><input type="text" maxLength={60} value={tpl.caption} onChange={(e) => patchOv({ caption: e.target.value })} /></label>
            <label className="field"><span>Name (shown with the date)</span><input type="text" maxLength={30} value={name} onChange={(e) => setName(e.target.value)} /></label>
            <div className="colors">
              <label>Background <input type="color" value={tpl.palette.bg} onChange={(e) => patchOv({ bg: e.target.value })} /></label>
              <label>Accent <input type="color" value={tpl.palette.accent} onChange={(e) => patchOv({ accent: e.target.value })} /></label>
              <label>Text <input type="color" value={tpl.palette.ink} onChange={(e) => patchOv({ ink: e.target.value })} /></label>
            </div>
            <label className="field"><span>Border</span>
              <select value={tpl.border} onChange={(e) => patchOv({ border: e.target.value as BorderStyle })}>{BORDERS.map((b) => <option key={b} value={b}>{b}</option>)}</select>
            </label>
            <label className="field"><span>Pattern</span>
              <select value={tpl.pattern} onChange={(e) => patchOv({ pattern: e.target.value as Pattern })}>{PATTERNS.map((b) => <option key={b} value={b}>{b}</option>)}</select>
            </label>
            <label className="field"><span>Font</span>
              <select value={tpl.font} onChange={(e) => patchOv({ font: e.target.value as FontKey })}>{FONTS.map((f) => <option key={f.key} value={f.key}>{f.label}</option>)}</select>
            </label>
            <Slider label="Photo spacing" value={tpl.gap} min={6} max={40} onChange={(v) => patchOv({ gap: v })} />
            <Slider label="Margin" value={tpl.margin} min={30} max={64} onChange={(v) => patchOv({ margin: v })} />
            <Slider label="Corner radius" value={tpl.radius} min={0} max={40} onChange={(v) => patchOv({ radius: v })} />
            <Slider label="Decorations" value={tpl.decoCount} min={0} max={40} onChange={(v) => patchOv({ decoCount: v })} />
            <div className="field"><span>Strip background</span>
              <div className="strip-background-grid" aria-label="Strip background choices">
                <button type="button" className={`strip-background-button ${!ov.stripBackground ? 'is-on' : ''}`} onClick={() => patchOv({ stripBackground: undefined })} aria-label="Use template background">
                  <span>None</span>
                </button>
                {STRIP_BACKGROUNDS.map((src, index) => (
                  <button key={src} type="button" className={`strip-background-button ${ov.stripBackground === src ? 'is-on' : ''}`} onClick={() => patchOv({ stripBackground: src })} aria-label={`Use strip background ${index + 1}`}>
                    <img src={src} alt="" draggable={false} />
                  </button>
                ))}
              </div>
            </div>
            <button type="button" className="btn btn-ghost" onClick={() => setOv({})}>Reset frame</button>
          </div>
        )}

        {tab === 'background' && (
          <div className="stack">
            <div className="field"><span>Background color</span>
              <input type="color" value={tpl.palette.bg} onChange={(e) => patchOv({ bg: e.target.value })} />
            </div>
            <div className="field"><span>Accent color</span>
              <input type="color" value={tpl.palette.accent} onChange={(e) => patchOv({ accent: e.target.value })} />
            </div>
            <div className="field"><span>Text color</span>
              <input type="color" value={tpl.palette.ink} onChange={(e) => patchOv({ ink: e.target.value })} />
            </div>
            <div className="field"><span>Strip background</span>
              <div className="strip-background-grid" aria-label="Strip background choices">
                <button type="button" className={`strip-background-button ${!ov.stripBackground ? 'is-on' : ''}`} onClick={() => patchOv({ stripBackground: undefined })} aria-label="Use template background">
                  <span>None</span>
                </button>
                {STRIP_BACKGROUNDS.map((src, index) => (
                  <button key={src} type="button" className={`strip-background-button ${ov.stripBackground === src ? 'is-on' : ''}`} onClick={() => patchOv({ stripBackground: src })} aria-label={`Use strip background ${index + 1}`}>
                    <img src={src} alt="" draggable={false} />
                  </button>
                ))}
              </div>
            </div>
            <button type="button" className="btn btn-ghost" onClick={() => setOv({})}>Reset background</button>
          </div>
        )}

        {tab === 'stickers' && (
          <div className="stack">
            <div className="row">
              <input type="text" placeholder="Add text" maxLength={30} value={textDraft} onChange={(e) => setTextDraft(e.target.value)} aria-label="Text to add" />
              <button type="button" className="btn btn-cream" onClick={addText}><Type size={16} /> Add</button>
            </div>
            <div className="row">
              <input type="text" placeholder="Sticker image URL" value={imageDraft} onChange={(e) => setImageDraft(e.target.value)} aria-label="Sticker image URL" />
              <button type="button" className="btn btn-cream" onClick={() => addImageSticker(imageDraft)}>Add image</button>
            </div>
            <p className="muted small">Use a transparent PNG/WebP link for a neat result.</p>
            <p className="muted small">Drag stickers and text on the strip to place them.</p>
            <div className="image-sticker-grid" aria-label="Sticker choices">
              {IMAGE_STICKERS.map((src, index) => (
                <button key={src} type="button" className="image-sticker-button" onClick={() => addImageSticker(src)} aria-label={`Add sticker ${index + 1}`}>
                  <img src={src} alt="" draggable={false} />
                </button>
              ))}
            </div>
            {selOverlay ? (
              <div className="stack">
                <Slider label="Size" value={selOverlay.size} min={12} max={selOverlay.kind === 'image' ? 240 : 90} onChange={(v) => patchOverlay(selOverlay.id, { size: v })} />
                <Slider label="Rotation" value={Math.round((selOverlay.rot * 180) / Math.PI)} min={-180} max={180} onChange={(v) => patchOverlay(selOverlay.id, { rot: (v * Math.PI) / 180 })} />
                <div className="row">
                  <label className="colors"><span>Color</span> <input type="color" value={selOverlay.color} onChange={(e) => patchOverlay(selOverlay.id, { color: e.target.value })} /></label>
                  <button type="button" className="btn btn-ghost" onClick={() => { setOverlays((os) => os.filter((o) => o.id !== selOverlay.id)); setSelId(null) }}><Trash2 size={16} /> Delete</button>
                </div>
              </div>
            ) : overlays.length > 0 ? <p className="muted small">Tap a sticker on the strip to edit it.</p> : null}
          </div>
        )}

        {tab === 'photo' && (
          <div className="stack">
            <div className="chips">
              {photos.map((_, i) => <button key={i} type="button" className={`chip ${cropIndex === i ? 'is-on' : ''}`} onClick={() => setCropIndex(i)}>Photo {i + 1}</button>)}
            </div>
            <button type="button" className="btn btn-cream" onClick={() => patchCrop({ rotate: (crop.rotate + 90) % 360 })}><RotateCw size={16} /> Rotate 90°</button>
            <Slider label="Zoom" value={crop.zoom} min={1} max={3} step={0.05} onChange={(v) => patchCrop({ zoom: v })} />
            <Slider label="Move left / right" value={crop.panX} min={-100} max={100} onChange={(v) => patchCrop({ panX: v })} />
            <Slider label="Move up / down" value={crop.panY} min={-100} max={100} onChange={(v) => patchCrop({ panY: v })} />
            <button type="button" className="btn btn-ghost" onClick={() => patchCrop(DEFAULT_CROP)}>Reset this photo</button>
          </div>
        )}

        <div className="export-bar">
          <button type="button" className="btn btn-primary" onClick={() => download('png')} disabled={busy}><Download size={16} /> PNG</button>
          <button type="button" className="btn btn-cream" onClick={() => download('jpg')} disabled={busy}><Download size={16} /> JPG</button>
          {configured && (user && !isAnonymous ? (
            <button type="button" className="btn btn-ghost" onClick={saveToGallery} disabled={busy}><Save size={16} /> Save to My Gallery</button>
          ) : (
            <Link to="/gallery" className="text-link">Sign in to save to My Gallery</Link>
          ))}
        </div>
        {configured && user && !isAnonymous && <p className="muted small">Saving uploads this strip to your private gallery. Nothing is uploaded unless you press Save.</p>}
        {notice && <p className="notice" role="status">{notice}</p>}
      </div>
    </section>
  )
}
