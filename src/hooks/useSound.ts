import { useCallback } from 'react'
import { useSoundSetting } from '@/contexts/SoundContext'

export type SoundName = 'click' | 'tick' | 'shutter' | 'start' | 'done'

let audioCtx: AudioContext | null = null

function ctx(): AudioContext | null {
  if (audioCtx) return audioCtx
  const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
  if (!Ctor) return null
  audioCtx = new Ctor()
  return audioCtx
}

function tone(a: AudioContext, freq: number, start: number, dur: number, gain = 0.18, type: OscillatorType = 'sine') {
  const o = a.createOscillator()
  const g = a.createGain()
  o.type = type
  o.frequency.value = freq
  g.gain.setValueAtTime(gain, a.currentTime + start)
  g.gain.exponentialRampToValueAtTime(0.0001, a.currentTime + start + dur)
  o.connect(g).connect(a.destination)
  o.start(a.currentTime + start)
  o.stop(a.currentTime + start + dur + 0.02)
}

function shutter(a: AudioContext) {
  const len = Math.floor(a.sampleRate * 0.12)
  const buf = a.createBuffer(1, len, a.sampleRate)
  const data = buf.getChannelData(0)
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len)
  const src = a.createBufferSource()
  const g = a.createGain()
  g.gain.value = 0.35
  src.buffer = buf
  src.connect(g).connect(a.destination)
  src.start()
  tone(a, 1800, 0, 0.04, 0.12, 'square')
  tone(a, 900, 0.07, 0.05, 0.1, 'square')
}

/** Suara dibuat langsung oleh browser (tanpa file audio) dan hanya bunyi setelah pengguna berinteraksi. */
export function useSound() {
  const { enabled, toggle } = useSoundSetting()

  const play = useCallback(
    (name: SoundName) => {
      if (!enabled) return
      const a = ctx()
      if (!a) return
      void a.resume().catch(() => undefined)
      if (name === 'click') tone(a, 620, 0, 0.05, 0.1)
      else if (name === 'tick') tone(a, 880, 0, 0.09, 0.15)
      else if (name === 'shutter') shutter(a)
      else if (name === 'start') { tone(a, 523, 0, 0.12); tone(a, 784, 0.12, 0.16) }
      else { tone(a, 659, 0, 0.12); tone(a, 784, 0.12, 0.12); tone(a, 1047, 0.24, 0.2) }
    },
    [enabled],
  )

  return { enabled, toggle, play }
}
