export type CameraErrorCode = 'insecure' | 'unsupported' | 'denied' | 'no-device' | 'busy' | 'unknown'

export class CameraError extends Error {
  code: CameraErrorCode
  constructor(code: CameraErrorCode, message: string) {
    super(message)
    this.code = code
  }
}

export type Facing = 'user' | 'environment'
export type ResolutionKey = '480' | '720' | '1080'

export const RESOLUTIONS: Record<ResolutionKey, { w: number; h: number; label: string }> = {
  '480': { w: 640, h: 480, label: '480p' },
  '720': { w: 1280, h: 720, label: '720p HD' },
  '1080': { w: 1920, h: 1080, label: '1080p Full HD' },
}

export interface OpenOptions {
  facing: Facing
  deviceId?: string
  resolution: ResolutionKey
}

function mapError(e: unknown): CameraError {
  const name = e instanceof DOMException ? e.name : ''
  if (name === 'NotAllowedError' || name === 'SecurityError') {
    return new CameraError('denied', 'Camera access was blocked. Allow the camera for this site in your browser, then try again.')
  }
  if (name === 'NotFoundError' || name === 'DevicesNotFoundError') {
    return new CameraError('no-device', 'No camera was found on this device.')
  }
  if (name === 'NotReadableError' || name === 'TrackStartError') {
    return new CameraError('busy', 'The camera is being used by another app. Close it and try again.')
  }
  return new CameraError('unknown', 'The camera could not be started. Try again or pick another camera.')
}

export async function openCamera({ facing, deviceId, resolution }: OpenOptions): Promise<MediaStream> {
  if (!window.isSecureContext) {
    throw new CameraError('insecure', 'The camera only works on a secure page (https:// or localhost).')
  }
  if (!navigator.mediaDevices?.getUserMedia) {
    throw new CameraError('unsupported', 'This browser does not support camera access.')
  }
  const r = RESOLUTIONS[resolution]
  const video: MediaTrackConstraints = {
    width: { ideal: r.w },
    height: { ideal: r.h },
    ...(deviceId ? { deviceId: { exact: deviceId } } : { facingMode: { ideal: facing } }),
  }
  try {
    return await navigator.mediaDevices.getUserMedia({ video, audio: false })
  } catch (e) {
    const name = e instanceof DOMException ? e.name : ''
    // Batasan terlalu ketat (mis. resolusi/kamera tidak ada): coba lagi tanpa batasan.
    if (name === 'OverconstrainedError' || name === 'ConstraintNotSatisfiedError') {
      try {
        return await navigator.mediaDevices.getUserMedia({ video: true, audio: false })
      } catch (e2) {
        throw mapError(e2)
      }
    }
    throw mapError(e)
  }
}

export function stopStream(stream: MediaStream | null | undefined): void {
  stream?.getTracks().forEach((t) => t.stop())
}

export async function listVideoInputs(): Promise<MediaDeviceInfo[]> {
  try {
    const all = await navigator.mediaDevices.enumerateDevices()
    return all.filter((d) => d.kind === 'videoinput')
  } catch {
    return []
  }
}
