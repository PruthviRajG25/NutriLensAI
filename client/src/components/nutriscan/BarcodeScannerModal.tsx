import { BrowserMultiFormatReader, type IScannerControls } from '@zxing/browser'
import {
  AlertCircle,
  Camera,
  ImageUp,
  Loader2,
  RefreshCw,
  X,
} from 'lucide-react'
import { useEffect, useRef, useState, type ChangeEvent } from 'react'

interface BarcodeScannerModalProps {
  onDetected: (barcode: string) => void
  onClose: () => void
}

export function BarcodeScannerModal({
  onDetected,
  onClose,
}: BarcodeScannerModalProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null)
  const controlsRef = useRef<IScannerControls | null>(null)
  const [cameraError, setCameraError] = useState<string | null>(null)
  const [cameraReady, setCameraReady] = useState(false)
  const [retryTick, setRetryTick] = useState(0)
  const [devices, setDevices] = useState<MediaDeviceInfo[]>([])
  const [selectedDeviceId, setSelectedDeviceId] = useState<string | undefined>(
    undefined,
  )

  useEffect(() => {
    let cancelled = false
    const reader = new BrowserMultiFormatReader()

    async function startCamera() {
      if (!videoRef.current) return
      setCameraError(null)
      setCameraReady(false)

      if (!navigator.mediaDevices?.getUserMedia) {
        setCameraError(
          'Live camera is not supported in this browser. Upload a barcode image below or type the digits manually.',
        )
        return
      }

      try {
        const list = await BrowserMultiFormatReader.listVideoInputDevices()
        if (!cancelled) {
          setDevices(list)
        }

        const deviceToUse = selectedDeviceId ?? list[0]?.deviceId
        const controls = await reader.decodeFromVideoDevice(
          deviceToUse,
          videoRef.current,
          (result) => {
            if (result && !cancelled) {
              const code = result.getText().trim()
              if (/^\d{8,14}$/.test(code)) {
                cancelled = true
                controlsRef.current?.stop()
                onDetected(code)
              }
            }
          },
        )
        if (cancelled) {
          controls.stop()
        } else {
          controlsRef.current = controls
          setCameraReady(true)
        }
      } catch (err) {
        if (!cancelled) {
          const name = err instanceof DOMException ? err.name : ''
          if (name === 'NotAllowedError' || name === 'PermissionDeniedError') {
            setCameraError(
              'Camera permission was denied or requires a page reload. Allow camera access and click Retry Camera, or upload a barcode image below.',
            )
          } else if (name === 'NotFoundError' || name === 'DevicesNotFoundError') {
            setCameraError(
              'No camera device was detected on this system. Upload a barcode photo below instead.',
            )
          } else if (name === 'NotReadableError' || name === 'TrackStartError') {
            setCameraError(
              'Camera is currently in use by another app or tab. Close the other camera stream and click Retry Camera.',
            )
          } else {
            setCameraError(
              'Camera access was unavailable or denied. You can upload a barcode photo or enter the barcode digits manually.',
            )
          }
        }
      }
    }

    void startCamera()
    return () => {
      cancelled = true
      controlsRef.current?.stop()
    }
  }, [onDetected, retryTick, selectedDeviceId])

  async function handleBarcodeImage(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return

    setCameraError(null)
    const objectUrl = URL.createObjectURL(file)
    try {
      const reader = new BrowserMultiFormatReader()
      const result = await reader.decodeFromImageUrl(objectUrl)
      const code = result.getText().trim()
      if (!/^\d{8,14}$/.test(code)) {
        setCameraError(
          `Decoded "${code}", which is not an 8–14 digit food barcode.`,
        )
        return
      }
      controlsRef.current?.stop()
      onDetected(code)
    } catch {
      setCameraError(
        'Could not detect a clear barcode in that image. Try a sharper photo or type the digits.',
      )
    } finally {
      URL.revokeObjectURL(objectUrl)
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Scan food barcode"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#071422]/75 p-4 backdrop-blur-xs"
    >
      <div className="w-full max-w-md rounded-2xl border border-border bg-card p-5 shadow-2xl">
        <div className="flex items-center justify-between border-b border-border pb-3">
          <div className="flex items-center gap-2">
            <Camera className="h-4 w-4 text-brand-green" />
            <h3 className="text-sm font-semibold text-navy-900">
              Scan Product Barcode
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close barcode scanner"
            className="rounded-lg p-1 text-ink-muted hover:bg-surface hover:text-navy-900"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-4 space-y-3">
          <div className="relative overflow-hidden rounded-xl border border-border bg-[#071422]">
            <video
              ref={videoRef}
              onLoadedData={() => setCameraReady(true)}
              className="h-56 w-full object-cover"
              muted
              playsInline
            />
            {!cameraReady && !cameraError ? (
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-[#071422] text-xs text-slate-300">
                <Loader2 className="h-6 w-6 animate-spin text-brand-green" />
                <span>Starting camera preview...</span>
              </div>
            ) : null}
          </div>

          {devices.length > 1 ? (
            <div className="flex items-center gap-2">
              <label
                htmlFor="barcode-camera-select"
                className="text-xs font-medium text-ink-muted"
              >
                Camera:
              </label>
              <select
                id="barcode-camera-select"
                value={selectedDeviceId ?? devices[0]?.deviceId ?? ''}
                onChange={(e) => setSelectedDeviceId(e.target.value)}
                className="flex-1 rounded-lg border border-border bg-surface px-2.5 py-1.5 text-xs text-ink focus:border-sky-accent focus:outline-none"
              >
                {devices.map((d, idx) => (
                  <option key={d.deviceId} value={d.deviceId}>
                    {d.label || `Camera ${idx + 1}`}
                  </option>
                ))}
              </select>
            </div>
          ) : null}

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
          ) : (
            <p className="text-center text-xs text-ink-muted">
              Point your camera at an EAN-13 / UPC barcode (e.g. 890... for
              India or imported codes).
            </p>
          )}

          <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-border bg-surface px-4 py-2.5 text-xs font-medium text-navy-900 hover:bg-sky-soft">
            <ImageUp className="h-4 w-4 text-sky-accent dark:text-sky-300" />
            <span>Or Decode Barcode from an Image File</span>
            <input
              type="file"
              accept="image/*"
              onChange={(e) => void handleBarcodeImage(e)}
              className="sr-only"
            />
          </label>
        </div>
      </div>
    </div>
  )
}
