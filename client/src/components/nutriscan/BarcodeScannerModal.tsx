import { BrowserMultiFormatReader, type IScannerControls } from '@zxing/browser'
import { AlertCircle, Camera, ImageUp, X } from 'lucide-react'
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

  useEffect(() => {
    let cancelled = false
    const reader = new BrowserMultiFormatReader()

    async function startCamera() {
      if (!videoRef.current) return
      try {
        const controls = await reader.decodeFromVideoDevice(
          undefined,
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
        }
      } catch {
        if (!cancelled) {
          setCameraError(
            'Camera access was unavailable or denied. You can upload a barcode photo or enter the barcode digits manually.',
          )
        }
      }
    }

    void startCamera()
    return () => {
      cancelled = true
      controlsRef.current?.stop()
    }
  }, [onDetected])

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
      className="fixed inset-0 z-50 flex items-center justify-center bg-navy-950/60 p-4 backdrop-blur-[1px]"
    >
      <div className="w-full max-w-md rounded-2xl border border-border bg-card p-5 shadow-xl">
        <div className="flex items-center justify-between border-b border-border pb-3">
          <div className="flex items-center gap-2">
            <Camera className="h-4 w-4 text-brand-green-dark" />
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
          <div className="overflow-hidden rounded-xl bg-navy-950">
            <video
              ref={videoRef}
              className="h-56 w-full object-cover"
              muted
              playsInline
            />
          </div>

          {cameraError ? (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-800 dark:border-amber-500/35 dark:bg-amber-500/15 dark:text-amber-200"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{cameraError}</span>
            </div>
          ) : (
            <p className="text-center text-xs text-ink-muted">
              Point your camera at an EAN-13 / UPC barcode (e.g. 890... for
              India or imported codes).
            </p>
          )}

          <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-border bg-surface px-4 py-2.5 text-xs font-medium text-navy-900 hover:bg-sky-soft">
            <ImageUp className="h-4 w-4 text-sky-accent" />
            <span>Or Decode Barcode from an Image File</span>
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={(e) => void handleBarcodeImage(e)}
              className="sr-only"
            />
          </label>
        </div>
      </div>
    </div>
  )
}
