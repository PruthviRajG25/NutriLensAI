import {
  AlertCircle,
  Camera,
  Check,
  Loader2,
  RefreshCw,
  RotateCcw,
  Upload,
  X,
} from 'lucide-react'
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
} from 'react'

interface CameraCaptureModalProps {
  title: string
  subtitle: string
  fileNamePrefix: string
  onCapture: (file: File) => void
  onClose: () => void
}

export function CameraCaptureModal({
  title,
  subtitle,
  fileNamePrefix,
  onCapture,
  onClose,
}: CameraCaptureModalProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null)
  const streamRef = useRef<MediaStream | null>(null)

  const [facingMode, setFacingMode] = useState<'environment' | 'user'>(
    'environment',
  )
  const [retryTick, setRetryTick] = useState(0)
  const [cameraError, setCameraError] = useState<string | null>(null)
  const [streamReady, setStreamReady] = useState(false)
  const [capturedBlob, setCapturedBlob] = useState<Blob | null>(null)
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)

  const stopStream = useCallback(() => {
    if (streamRef.current) {
      for (const track of streamRef.current.getTracks()) {
        track.stop()
      }
      streamRef.current = null
    }
    setStreamReady(false)
  }, [])

  useEffect(() => {
    if (previewUrl) return

    let cancelled = false
    async function startCamera() {
      stopStream()
      setCameraError(null)

      if (!navigator.mediaDevices?.getUserMedia) {
        setCameraError(
          'Live camera is not supported in this browser. Use "Capture via Device" below instead.',
        )
        return
      }

      try {
        let stream: MediaStream
        try {
          stream = await navigator.mediaDevices.getUserMedia({
            video: {
              facingMode: { ideal: facingMode },
              width: { ideal: 1920 },
              height: { ideal: 1080 },
            },
            audio: false,
          })
        } catch (constraintErr) {
          const errName =
            constraintErr instanceof DOMException ? constraintErr.name : ''
          if (
            errName === 'OverconstrainedError' ||
            errName === 'ConstraintNotSatisfiedError'
          ) {
            stream = await navigator.mediaDevices.getUserMedia({
              video: true,
              audio: false,
            })
          } else {
            throw constraintErr
          }
        }

        if (cancelled) {
          for (const track of stream.getTracks()) track.stop()
          return
        }
        streamRef.current = stream
        if (videoRef.current) {
          videoRef.current.srcObject = stream
          await videoRef.current.play()
        }
        setStreamReady(true)
      } catch (err) {
        if (!cancelled) {
          const name = err instanceof DOMException ? err.name : ''
          if (name === 'NotAllowedError' || name === 'PermissionDeniedError') {
            setCameraError(
              'Camera permission was denied or requires a page reload. Allow camera access and click Retry Camera, or use "Capture via Device" below.',
            )
          } else if (name === 'NotFoundError' || name === 'DevicesNotFoundError') {
            setCameraError(
              'No camera device was found on this system. Use "Capture via Device" below instead.',
            )
          } else if (name === 'NotReadableError' || name === 'TrackStartError') {
            setCameraError(
              'Camera is in use by another app or tab. Close it and click Retry Camera.',
            )
          } else {
            setCameraError(
              'Camera access was unavailable or denied. Allow camera permissions or use "Capture via Device" below.',
            )
          }
        }
      }
    }

    void startCamera()
    return () => {
      cancelled = true
      stopStream()
    }
  }, [facingMode, previewUrl, retryTick, stopStream])

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl)
    }
  }, [previewUrl])

  function handleSnapPhoto() {
    const video = videoRef.current
    if (!video || video.videoWidth === 0 || video.videoHeight === 0) return

    const canvas = document.createElement('canvas')
    canvas.width = video.videoWidth
    canvas.height = video.videoHeight
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    ctx.drawImage(video, 0, 0, canvas.width, canvas.height)
    canvas.toBlob(
      (blob) => {
        if (!blob) return
        stopStream()
        setCapturedBlob(blob)
        setPreviewUrl(URL.createObjectURL(blob))
      },
      'image/jpeg',
      0.92,
    )
  }

  function handleRetake() {
    if (previewUrl) URL.revokeObjectURL(previewUrl)
    setPreviewUrl(null)
    setCapturedBlob(null)
  }

  function handleConfirmPhoto() {
    if (!capturedBlob) return
    const stamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19)
    const file = new File([capturedBlob], `${fileNamePrefix}-${stamp}.jpg`, {
      type: 'image/jpeg',
    })
    stopStream()
    onCapture(file)
  }

  function handleNativeCapture(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    stopStream()
    onCapture(file)
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={title}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#071422]/75 p-4 backdrop-blur-xs"
    >
      <div className="w-full max-w-lg rounded-2xl border border-border bg-card p-5 shadow-2xl">
        <div className="flex items-center justify-between border-b border-border pb-3">
          <div className="flex items-center gap-2">
            <Camera className="h-4 w-4 text-brand-green" />
            <div>
              <h3 className="text-sm font-semibold text-navy-900">{title}</h3>
              <p className="text-[11px] text-ink-muted">{subtitle}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              stopStream()
              onClose()
            }}
            aria-label="Close camera capture"
            className="rounded-lg p-1 text-ink-muted hover:bg-surface hover:text-navy-900"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-4 space-y-3">
          <div className="relative overflow-hidden rounded-xl border border-border bg-[#071422]">
            {previewUrl ? (
              <img
                src={previewUrl}
                alt="Captured preview"
                className="h-72 w-full object-contain"
              />
            ) : (
              <>
                <video
                  ref={videoRef}
                  onLoadedData={() => setStreamReady(true)}
                  className="h-72 w-full object-cover"
                  muted
                  playsInline
                />
                {!streamReady && !cameraError ? (
                  <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-[#071422] text-xs text-slate-300">
                    <Loader2 className="h-6 w-6 animate-spin text-brand-green" />
                    <span>Starting camera preview...</span>
                  </div>
                ) : null}
              </>
            )}

            {!previewUrl && !cameraError && streamReady ? (
              <button
                type="button"
                onClick={() =>
                  setFacingMode((prev) =>
                    prev === 'environment' ? 'user' : 'environment',
                  )
                }
                title="Switch camera"
                className="absolute top-2.5 right-2.5 inline-flex items-center gap-1 rounded-full border border-white/20 bg-black/50 px-2.5 py-1 text-[11px] font-medium text-white backdrop-blur-xs transition-colors hover:bg-black/70"
              >
                <RefreshCw className="h-3 w-3" />
                <span>Flip</span>
              </button>
            ) : null}
          </div>

          {cameraError ? (
            <div className="space-y-2">
              <div
                role="alert"
                className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-800 dark:border-amber-500/35 dark:bg-amber-500/15 dark:text-amber-200"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{cameraError}</span>
              </div>
              <button
                type="button"
                onClick={() => setRetryTick((t) => t + 1)}
                className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-border bg-surface px-3 py-2 text-xs font-medium text-navy-900 hover:bg-sky-soft"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                <span>Retry Camera</span>
              </button>
            </div>
          ) : null}

          <div className="flex flex-wrap items-center justify-between gap-2.5">
            {previewUrl ? (
              <>
                <button
                  type="button"
                  onClick={handleRetake}
                  className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-border bg-surface px-4 py-2.5 text-xs font-medium text-navy-900 transition-colors hover:bg-sky-soft"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Retake</span>
                </button>
                <button
                  type="button"
                  onClick={handleConfirmPhoto}
                  className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-brand-green px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-brand-green-dark"
                >
                  <Check className="h-3.5 w-3.5" />
                  <span>Use Photo &amp; Extract</span>
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  disabled={!streamReady}
                  onClick={handleSnapPhoto}
                  className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-brand-green px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-brand-green-dark disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <Camera className="h-3.5 w-3.5" />
                  <span>Capture Photo</span>
                </button>
                <label className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-border bg-surface px-3.5 py-2.5 text-xs font-medium text-navy-900 transition-colors hover:bg-sky-soft">
                  <Upload className="h-3.5 w-3.5 text-sky-accent dark:text-sky-300" />
                  <span>Capture via Device</span>
                  <input
                    type="file"
                    accept="image/*"
                    capture="environment"
                    onChange={(e) => handleNativeCapture(e)}
                    className="sr-only"
                  />
                </label>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
