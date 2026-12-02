import { useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { Menu, Volume2, VolumeX, X } from 'lucide-react'
import { useSound } from '@/hooks/useSound'

const links = [
  { to: '/', label: 'Home', end: true },
  { to: '/real-time', label: 'Real-Time' },
  { to: '/ldr', label: 'LDR Booth' },
  { to: '/templates', label: 'Templates' },
  { to: '/gallery', label: 'My Gallery' },
  { to: '/#donation', label: 'Donate' },
  { to: '/about', label: 'About' },
]

export default function Navbar() {
  const [open, setOpen] = useState(false)
  const { enabled, toggle } = useSound()

  return (
    <header className="nav">
      <Link to="/" className="nav-logo" onClick={() => setOpen(false)}>
        Yount<span>Booth</span>
      </Link>

      <nav className={`nav-links ${open ? 'is-open' : ''}`} aria-label="Main">
        {links.map((l) => (
          <NavLink key={l.to} to={l.to} end={l.end} onClick={() => setOpen(false)}>
            {l.label}
          </NavLink>
        ))}
      </nav>

      <div className="nav-actions">
        <button
          type="button"
          className="icon-btn"
          onClick={toggle}
          aria-pressed={enabled}
          aria-label={enabled ? 'Turn sound off' : 'Turn sound on'}
        >
          {enabled ? <Volume2 size={20} /> : <VolumeX size={20} />}
        </button>
        <button
          type="button"
          className="icon-btn nav-burger"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-label={open ? 'Close menu' : 'Open menu'}
        >
          {open ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>
    </header>
  )
}
