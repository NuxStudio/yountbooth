import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { Check, Heart, Search, X } from 'lucide-react'
import TemplateCanvas from '@/components/templates/TemplateCanvas'
import { allTemplates, categories } from '@/templates'
import { CATEGORY_LABELS, type Category, type TemplateConfig } from '@/types/template'
import { useFavorites } from '@/hooks/useFavorites'
import { useSelectedTemplate } from '@/contexts/TemplateContext'

type Filter = 'all' | 'featured' | 'popular' | 'new' | 'favorites' | Category

const quickFilters: { key: Filter; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'featured', label: 'Featured' },
  { key: 'popular', label: 'Popular' },
  { key: 'new', label: 'New' },
  { key: 'favorites', label: 'Favorites' },
]

export default function TemplateGallery() {
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState<Filter>('all')
  const [open, setOpen] = useState<TemplateConfig | null>(null)
  const { isFavorite, toggle, favorites } = useFavorites()
  const { selected, select } = useSelectedTemplate()

  const list = useMemo(() => {
    const q = query.trim().toLowerCase()
    return allTemplates.filter((t) => {
      if (filter === 'favorites' && !favorites.includes(t.id)) return false
      if ((filter === 'featured' || filter === 'popular' || filter === 'new') && !t.tags.includes(filter)) return false
      if ((categories as string[]).includes(filter) && t.category !== filter) return false
      if (!q) return true
      return t.name.toLowerCase().includes(q) || CATEGORY_LABELS[t.category].toLowerCase().includes(q)
    })
  }, [query, filter, favorites])

  return (
    <section className="gallery">
      <header className="gallery-head">
        <h1 className="display">Template Gallery</h1>
        <p className="lead">{allTemplates.length} photo strip designs. Pick one and use it in either booth.</p>
      </header>

      {selected && (
        <div className="selected-bar" role="status">
          <span>Selected template: <strong>{selected.name}</strong></span>
          <span className="selected-links">
            <Link to="/real-time">Use in Real-Time</Link>
            <Link to="/ldr">Use in LDR</Link>
          </span>
        </div>
      )}

      <div className="gallery-tools">
        <label className="search">
          <Search size={18} aria-hidden="true" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search templates"
            aria-label="Search templates"
          />
        </label>
        <div className="chips" role="group" aria-label="Filter templates">
          {[...quickFilters, ...categories.map((c) => ({ key: c as Filter, label: CATEGORY_LABELS[c] }))].map((f) => (
            <button
              key={f.key}
              type="button"
              className={`chip ${filter === f.key ? 'is-on' : ''}`}
              aria-pressed={filter === f.key}
              onClick={() => setFilter(f.key)}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {list.length === 0 ? (
        <p className="empty">
          {filter === 'favorites'
            ? 'No favorites yet. Tap the heart on a template to save it here.'
            : 'No templates match your search. Try another word or clear the filter.'}
        </p>
      ) : (
        <ul className="tpl-grid">
          {list.map((t) => (
            <li key={t.id} className="tpl-card">
              <button type="button" className="tpl-open" onClick={() => setOpen(t)} aria-label={`Preview ${t.name}`}>
                <TemplateCanvas template={t} scale={0.4} />
              </button>
              <div className="tpl-meta">
                <div className="tpl-meta-label">
                  <strong>{t.name}</strong>
                  <span>{CATEGORY_LABELS[t.category]}{selected?.id === t.id ? ' · selected' : ''}</span>
                </div>
                <button
                  type="button"
                  className={`fav ${isFavorite(t.id) ? 'is-on' : ''}`}
                  onClick={() => toggle(t.id)}
                  aria-pressed={isFavorite(t.id)}
                  aria-label={isFavorite(t.id) ? `Remove ${t.name} from favorites` : `Add ${t.name} to favorites`}
                >
                  <Heart size={18} fill={isFavorite(t.id) ? 'currentColor' : 'none'} />
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}

      <AnimatePresence>
        {open && (
          <PreviewModal
            template={open}
            chosen={selected?.id === open.id}
            onClose={() => setOpen(null)}
            onUse={() => {
              select(open.id)
              setOpen(null)
            }}
          />
        )}
      </AnimatePresence>
    </section>
  )
}

function PreviewModal({ template, chosen, onClose, onUse }: { template: TemplateConfig; chosen: boolean; onClose: () => void; onUse: () => void }) {
  const [count, setCount] = useState(4)
  const closeRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    closeRef.current?.focus()
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    document.addEventListener('keydown', onKey)
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = prev
    }
  }, [onClose])

  return (
    <motion.div className="modal-back" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}>
      <motion.div
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-label={`${template.name} preview`}
        initial={{ y: 24, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 24, opacity: 0 }}
        onClick={(e) => e.stopPropagation()}
      >
        <button ref={closeRef} type="button" className="icon-btn modal-close" onClick={onClose} aria-label="Close preview">
          <X size={20} />
        </button>
        <div className="modal-preview">
          <TemplateCanvas template={template} count={count} scale={0.55} />
        </div>
        <div className="modal-info">
          <h2 className="display">{template.name}</h2>
          <p className="muted">{CATEGORY_LABELS[template.category]}</p>
          <div className="chips" role="group" aria-label="Number of photos">
            {[2, 3, 4, 6].map((n) => (
              <button key={n} type="button" className={`chip ${count === n ? 'is-on' : ''}`} aria-pressed={count === n} onClick={() => setCount(n)}>
                {n} photos
              </button>
            ))}
          </div>
          <button type="button" className="btn btn-primary" onClick={onUse}>
            {chosen ? <><Check size={16} /> Selected</> : 'Use Template'}
          </button>
        </div>
      </motion.div>
    </motion.div>
  )
}
