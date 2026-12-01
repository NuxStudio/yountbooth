import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react'
import { Download, Heart, LogOut, Trash2 } from 'lucide-react'
import NotConfigured from '@/components/room/NotConfigured'
import { useAuth } from '@/contexts/AuthContext'
import { downloadBlob } from '@/engine/exportImage'
import { fetchBlob, listStrips, removeStrip, setFavorite, type StripRecord } from '@/services/photo.service'
import { getTemplate } from '@/templates'

function AuthPanel() {
  const { signIn, signUp } = useAuth()
  const [mode, setMode] = useState<'in' | 'up'>('in')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [msg, setMsg] = useState('')
  const [busy, setBusy] = useState(false)

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    setBusy(true)
    setMsg((await (mode === 'in' ? signIn(email, password) : signUp(email, password))) ?? '')
    setBusy(false)
  }

  return (
    <section className="page-narrow">
      <h1 className="display">My Gallery</h1>
      <p className="lead">Sign in to keep your photo strips in a private gallery that only you can open.</p>
      <form className="stack" onSubmit={submit}>
        <label className="field"><span>Email</span><input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required autoComplete="email" /></label>
        <label className="field"><span>Password</span><input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required minLength={8} autoComplete={mode === 'in' ? 'current-password' : 'new-password'} /></label>
        {msg && <p className="notice" role="alert">{msg}</p>}
        <div className="btn-row">
          <button type="submit" className="btn btn-primary" disabled={busy}>{mode === 'in' ? 'Sign in' : 'Create account'}</button>
          <button type="button" className="btn btn-ghost" onClick={() => { setMode(mode === 'in' ? 'up' : 'in'); setMsg('') }}>{mode === 'in' ? 'I need an account' : 'I have an account'}</button>
        </div>
      </form>
      <p className="muted small">You can use the booths without an account. Nothing is saved online unless you sign in and press Save.</p>
    </section>
  )
}

export default function MyGallery() {
  const { configured, user, isAnonymous, loading, signOut } = useAuth()
  const [items, setItems] = useState<StripRecord[]>([])
  const [busy, setBusy] = useState(true)
  const [error, setError] = useState('')
  const [onlyFav, setOnlyFav] = useState(false)
  const [tplFilter, setTplFilter] = useState('')
  const signedIn = Boolean(user && !isAnonymous)

  const load = useCallback(async () => {
    setBusy(true)
    try { setItems(await listStrips()); setError('') } catch (e) { setError(e instanceof Error ? e.message : 'Could not load your gallery.') } finally { setBusy(false) }
  }, [])

  useEffect(() => { if (signedIn) void load() }, [signedIn, load])

  const shown = useMemo(() => items.filter((i) => (!onlyFav || i.is_favorite) && (!tplFilter || i.template_id === tplFilter)), [items, onlyFav, tplFilter])
  const usedTemplates = useMemo(() => Array.from(new Set(items.map((i) => i.template_id).filter((x): x is string => Boolean(x)))), [items])

  if (!configured) return <NotConfigured what="My Gallery" />
  if (loading) return <section className="page-narrow"><h1 className="display">My Gallery</h1></section>
  if (!signedIn) return <AuthPanel />

  const download = async (i: StripRecord) => {
    try { downloadBlob(await fetchBlob(i.url), `yountbooth-${i.id}.${i.storage_path.endsWith('.jpg') ? 'jpg' : 'png'}`) } catch { setError('Download failed. Try again.') }
  }
  const toggleFav = async (i: StripRecord) => {
    try { await setFavorite(i.id, !i.is_favorite); setItems((xs) => xs.map((x) => (x.id === i.id ? { ...x, is_favorite: !x.is_favorite } : x))) } catch { setError('Could not update favorite.') }
  }
  const remove = async (i: StripRecord) => {
    if (!window.confirm('Delete this photo strip permanently?')) return
    try { await removeStrip(i); setItems((xs) => xs.filter((x) => x.id !== i.id)) } catch { setError('Could not delete. Try again.') }
  }

  return (
    <section className="gallery">
      <header className="gallery-head">
        <h1 className="display">My Gallery</h1>
        <p className="muted">Signed in as {user?.email}. Only you can see these photos.</p>
      </header>
      <div className="gallery-tools">
        <div className="chips">
          <button type="button" className={`chip ${!onlyFav ? 'is-on' : ''}`} aria-pressed={!onlyFav} onClick={() => setOnlyFav(false)}>All</button>
          <button type="button" className={`chip ${onlyFav ? 'is-on' : ''}`} aria-pressed={onlyFav} onClick={() => setOnlyFav(true)}>Favorites</button>
          {usedTemplates.length > 0 && (
            <select value={tplFilter} onChange={(e) => setTplFilter(e.target.value)} aria-label="Filter by template" className="mini-select">
              <option value="">All templates</option>
              {usedTemplates.map((t) => <option key={t} value={t}>{getTemplate(t)?.name ?? t}</option>)}
            </select>
          )}
          <button type="button" className="chip" onClick={() => void signOut()}><LogOut size={14} /> Sign out</button>
        </div>
      </div>
      {error && <p className="notice" role="alert">{error}</p>}
      {busy ? <p className="muted">Loading…</p> : shown.length === 0 ? (
        <p className="empty">{items.length === 0 ? 'Nothing here yet. Open the editor after taking a strip and press Save to My Gallery.' : 'No photos match this filter.'}</p>
      ) : (
        <ul className="tpl-grid">
          {shown.map((i) => (
            <li key={i.id} className="tpl-card">
              <div className="tpl-open"><img src={i.url} alt={`Photo strip made on ${new Date(i.created_at).toLocaleDateString()}`} loading="lazy" /></div>
              <div className="tpl-meta">
                <div><strong>{getTemplate(i.template_id)?.name ?? 'Photo strip'}</strong><span>{new Date(i.created_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}</span></div>
                <div className="btn-row">
                  <button type="button" className={`fav ${i.is_favorite ? 'is-on' : ''}`} onClick={() => void toggleFav(i)} aria-pressed={i.is_favorite} aria-label="Favorite"><Heart size={18} fill={i.is_favorite ? 'currentColor' : 'none'} /></button>
                  <button type="button" className="fav" onClick={() => void download(i)} aria-label="Download"><Download size={18} /></button>
                  <button type="button" className="fav" onClick={() => void remove(i)} aria-label="Delete"><Trash2 size={18} /></button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
