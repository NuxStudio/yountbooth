import { useEffect, useRef, useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { Volume2, VolumeX } from 'lucide-react'
import Navbar from './Navbar'
import Footer from './Footer'
import { useSoundSetting } from '@/contexts/SoundContext'

const MUSIC_URL = ((import.meta.env.VITE_MUSIC_URL as string | undefined)?.trim() ?? '') || 'https://files.catbox.moe/wh0js2.webm'

export default function Layout() {
  const { pathname, hash } = useLocation()
  const { enabled, toggle } = useSoundSetting()
  const audioRef = useRef<HTMLAudioElement | null>(null)
  const [blocked, setBlocked] = useState(false)

  useEffect(() => {
    if (!MUSIC_URL) return
    const audio = new Audio(MUSIC_URL)
    audio.loop = true
    audio.volume = 0.35
    audio.preload = 'auto'
    audioRef.current = audio

    const play = () => {
      if (!enabled) return
      void audio.play().then(() => setBlocked(false)).catch(() => setBlocked(true))
    }
    play()

    const restart = () => {
      if (!enabled) return
      audio.currentTime = 0
      void audio.play().catch(() => setBlocked(true))
    }
    audio.addEventListener('ended', restart)

    const unlock = () => {
      play()
      if (!blocked) {
        window.removeEventListener('pointerdown', unlock)
        window.removeEventListener('keydown', unlock)
      }
    }
    window.addEventListener('pointerdown', unlock, { once: true })
    window.addEventListener('keydown', unlock, { once: true })

    return () => {
      window.removeEventListener('pointerdown', unlock)
      window.removeEventListener('keydown', unlock)
      audio.removeEventListener('ended', restart)
      audio.pause()
      audioRef.current = null
    }
  }, [enabled])

  useEffect(() => {
    const audio = audioRef.current
    if (!audio) return
    if (enabled) void audio.play().catch(() => setBlocked(true))
    else audio.pause()
  }, [enabled])

  useEffect(() => {
    if (hash) {
      let attempts = 0
      const scrollToHash = () => {
        const target = document.getElementById(hash.slice(1))
        if (target) { target.scrollIntoView({ behavior: 'smooth', block: 'start' }); return }
        attempts += 1
        if (attempts < 12) requestAnimationFrame(scrollToHash)
      }
      requestAnimationFrame(scrollToHash)
      return
    }
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior })
  }, [pathname, hash])

  return (
    <>
      <a href="#main" className="skip-link">Skip to content</a>
      <Navbar />
      {MUSIC_URL && (
        <button type="button" className="music-toggle" onClick={toggle} aria-label={enabled ? 'Mute background music' : 'Play background music'} title={blocked ? 'Tap to play music' : undefined}>
          {enabled ? <Volume2 size={18} /> : <VolumeX size={18} />}
        </button>
      )}
      <main id="main"><Outlet key={pathname} /></main>
      <Footer />
    </>
  )
}
