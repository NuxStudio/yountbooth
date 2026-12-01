import { useEffect, useRef } from 'react'
import { Track, type Participant } from 'livekit-client'

interface Props {
  participant: Participant
  local?: boolean
  onVideo?: (el: HTMLVideoElement | null) => void
}

export default function VideoTile({ participant, local, onVideo }: Props) {
  const ref = useRef<HTMLVideoElement>(null)
  const track = participant.getTrackPublication(Track.Source.Camera)?.videoTrack

  useEffect(() => {
    const el = ref.current
    if (!el || !track) return
    track.attach(el)
    return () => {
      track.detach(el)
    }
  }, [track])

  useEffect(() => {
    onVideo?.(ref.current)
    return () => onVideo?.(null)
  }, [onVideo])

  return (
    <figure className="tile">
      <video ref={ref} className={local ? 'is-mirror' : ''} playsInline muted={local} autoPlay />
      {!track && <div className="tile-off">Camera off</div>}
      <figcaption>{participant.name || 'Guest'}{local ? ' (you)' : ''}</figcaption>
    </figure>
  )
}
