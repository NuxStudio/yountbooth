import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import NotConfigured from '@/components/room/NotConfigured'
import { useAuth } from '@/contexts/AuthContext'

export default function LDRBooth() {
  const { configured } = useAuth()
  const navigate = useNavigate()
  const [code, setCode] = useState('')

  if (!configured) return <NotConfigured what="LDR Booth" />

  const join = (e: FormEvent) => {
    e.preventDefault()
    const c = code.trim().toUpperCase()
    if (c) navigate(`/ldr/join/${c}`)
  }

  return (
    <section className="page-narrow">
      <h1 className="display">LDR Booth</h1>
      <p className="tagline">Different places, one beautiful memory.</p>
      <p className="lead">Create a room, send the link, and take one photo strip together over live video.</p>
      <div className="btn-row">
        <Link to="/ldr/create" className="btn btn-primary">Create Room</Link>
      </div>
      <form className="join-form" onSubmit={join}>
        <label className="field">
          <span>Have a room code?</span>
          <input type="text" value={code} onChange={(e) => setCode(e.target.value)} placeholder="e.g. K7PX3M" maxLength={10} autoCapitalize="characters" />
        </label>
        <button type="submit" className="btn btn-cream" disabled={!code.trim()}>Join Room</button>
      </form>
    </section>
  )
}
