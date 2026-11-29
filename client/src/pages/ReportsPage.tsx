import {
  AlertCircle,
  Camera,
  Check,
  CheckCircle2,
  FileText,
  Loader2,
  Pencil,
  Plus,
  Trash2,
  Upload,
  X,
} from 'lucide-react'
import { useEffect, useRef, useState, type ChangeEvent } from 'react'
import { CameraCaptureModal } from '../components/ui/CameraCaptureModal'
import { Card, CardBody, CardHeader } from '../components/ui/Card'
import { StatePanel } from '../components/ui/StatePanel'
import { StatusBadge } from '../components/ui/StatusBadge'
import {
  confirmLabReport,
  deleteLabReport,
  fetchTrackingTrends,
  renameLabReport,
  uploadLabReport,
} from '../services/nutriDataService'
import type { LabMarker, LabReport } from '../types/api'
import { formatShortDate } from '../utils/healthCalculations'

export function ReportsPage() {
  const [reports, setReports] = useState<LabReport[]>([])
  const [activeReport, setActiveReport] = useState<LabReport | null>(null)
  const [editableFileName, setEditableFileName] = useState('')
  const [editableMarkers, setEditableMarkers] = useState<LabMarker[]>([])

  const [renamingId, setRenamingId] = useState<string | null>(null)
  const [renameDraft, setRenameDraft] = useState('')
  const [savingRename, setSavingRename] = useState(false)

  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null)
  const [deletingId, setDeletingId] = useState<string | null>(null)

  const [loading, setLoading] = useState(true)
  const [uploading, setUploading] = useState(false)
  const [cameraOpen, setCameraOpen] = useState(false)
  const [confirming, setConfirming] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)

  const editorRef = useRef<HTMLDivElement | null>(null)

  function selectReportForEdit(report: LabReport, scrollToEditor = false) {
    setActiveReport(report)
    setEditableFileName(report.fileName)
    setEditableMarkers(report.markers)
    setError(null)
    setNotice(null)
    if (scrollToEditor) {
      setTimeout(() => {
        editorRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
      }, 40)
    }
  }

  useEffect(() => {
    let active = true
    async function load() {
      try {
        const trends = await fetchTrackingTrends('all')
        if (!active) return
        setReports(trends.recentReports)
        if (trends.recentReports.length > 0) {
          setActiveReport(trends.recentReports[0])
          setEditableFileName(trends.recentReports[0].fileName)
          setEditableMarkers(trends.recentReports[0].markers)
        }
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : 'Failed to load laboratory reports.',
          )
        }
      } finally {
        if (active) setLoading(false)
      }
    }
    void load()
    return () => {
      active = false
    }
  }, [])

  async function processReportFile(file: File) {
    setError(null)
    const allowed = [
      'application/pdf',
      'image/jpeg',
      'image/png',
      'image/webp',
    ]
    if (!allowed.includes(file.type)) {
      setError('Please upload a PDF, JPG, PNG, or WebP laboratory report.')
      return
    }
    if (file.size > 10 * 1024 * 1024) {
      setError('Report file must be 10 MB or smaller.')
      return
    }

    setUploading(true)
    setNotice(null)
    try {
      const report = await uploadLabReport(file)
      setReports((prev) => [report, ...prev])
      setActiveReport(report)
      setEditableFileName(report.fileName)
      setEditableMarkers(report.markers)
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Failed to extract lab report.',
      )
    } finally {
      setUploading(false)
    }
  }

  async function handleUpload(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    await processReportFile(file)
  }

  function updateMarker(
    id: string,
    field: 'markerName' | 'value' | 'unit' | 'referenceRange',
    val: string,
  ) {
    setEditableMarkers((prev) =>
      prev.map((m) => {
        if (m.id !== id) return m
        if (field === 'markerName') {
          return { ...m, markerName: val }
        }
        return { ...m, [field]: val.trim() === '' ? null : val }
      }),
    )
  }

  function handleAddMarkerRow() {
    const tempId = `temp-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`
    setEditableMarkers((prev) => [
      ...prev,
      {
        id: tempId,
        markerName: 'New Marker',
        value: null,
        unit: null,
        referenceRange: null,
        uncertain: false,
        confirmed: false,
      },
    ])
  }

  function handleRemoveMarkerRow(id: string) {
    setEditableMarkers((prev) => prev.filter((m) => m.id !== id))
  }

  async function handleConfirm() {
    if (!activeReport) return
    const trimmedName = editableFileName.trim()
    if (!trimmedName) {
      setError('Document name cannot be empty.')
      return
    }
    const sanitizedMarkers = editableMarkers
      .map((m) => ({
        ...m,
        markerName: m.markerName.trim(),
      }))
      .filter((m) => m.markerName.length > 0)

    setConfirming(true)
    setError(null)
    setNotice(null)
    try {
      const updated = await confirmLabReport(
        activeReport.id,
        sanitizedMarkers,
        trimmedName,
      )
      setActiveReport(updated)
      setEditableFileName(updated.fileName)
      setEditableMarkers(updated.markers)
      setReports((prev) =>
        prev.map((r) => (r.id === updated.id ? updated : r)),
      )
      setNotice('Report name and markers saved successfully.')
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to save report changes.',
      )
    } finally {
      setConfirming(false)
    }
  }

  async function handleSaveRename(reportId: string) {
    const trimmed = renameDraft.trim()
    if (!trimmed) {
      setError('Document name cannot be empty.')
      return
    }
    setSavingRename(true)
    setError(null)
    setNotice(null)
    try {
      const updated = await renameLabReport(reportId, trimmed)
      setReports((prev) =>
        prev.map((r) => (r.id === updated.id ? updated : r)),
      )
      if (activeReport?.id === updated.id) {
        setActiveReport(updated)
        setEditableFileName(updated.fileName)
      }
      setRenamingId(null)
      setRenameDraft('')
      setNotice(`Renamed report to "${updated.fileName}".`)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to rename report.')
    } finally {
      setSavingRename(false)
    }
  }

  async function handleDeleteReport(reportId: string) {
    setDeletingId(reportId)
    setError(null)
    setNotice(null)
    try {
      await deleteLabReport(reportId)
      const remaining = reports.filter((r) => r.id !== reportId)
      setReports(remaining)
      if (activeReport?.id === reportId) {
        const next = remaining[0] ?? null
        setActiveReport(next)
        setEditableFileName(next?.fileName ?? '')
        setEditableMarkers(next?.markers ?? [])
      }
      setConfirmDeleteId(null)
      setNotice('Laboratory report deleted.')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to delete report.')
    } finally {
      setDeletingId(null)
    }
  }

  if (loading) {
    return (
      <StatePanel
        variant="loading"
        title="Loading laboratory reports"
        description="Retrieving uploaded reports and extracted marker history."
      />
    )
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader
          title="Upload Laboratory Report"
          subtitle="PDF or image report (max 10 MB). Original units and reference ranges are preserved — never fabricated."
        />
        <CardBody>
          {error ? (
            <div
              role="alert"
              className="mb-4 flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700 dark:border-rose-500/35 dark:bg-rose-500/15 dark:text-rose-300"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          ) : null}

          {notice ? (
            <div
              role="status"
              className="mb-4 flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-brand-green-soft px-3.5 py-2.5 text-sm text-brand-green-dark dark:border-emerald-500/35 dark:bg-emerald-500/15 dark:text-emerald-300"
            >
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{notice}</span>
            </div>
          ) : null}

          {uploading ? (
            <div className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-brand-green/50 bg-surface px-6 py-8 text-center">
              <Loader2 className="h-8 w-8 animate-spin text-brand-green" />
              <p className="mt-2 text-sm font-medium text-navy-900">
                Extracting markers from report...
              </p>
              <p className="mt-1 text-xs text-ink-muted">
                Preserving units and reference ranges from your document
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => setCameraOpen(true)}
                className="btn-glossy flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-border bg-surface px-4 py-7 text-center transition-colors hover:border-brand-green hover:bg-brand-green-soft/30"
              >
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-green-soft text-brand-green-dark dark:bg-emerald-500/15 dark:text-emerald-300">
                  <Camera className="h-6 w-6" />
                </span>
                <p className="mt-2.5 text-sm font-semibold text-navy-900">
                  Open Camera
                </p>
                <p className="mt-1 text-xs text-ink-muted">
                  Capture lab report with camera
                </p>
              </button>

              <label className="btn-glossy flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-border bg-surface px-4 py-7 text-center transition-colors hover:border-sky-accent hover:bg-sky-soft/40">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-sky-soft text-sky-accent dark:bg-sky-500/15 dark:text-sky-300">
                  <Upload className="h-6 w-6" />
                </span>
                <p className="mt-2.5 text-sm font-semibold text-navy-900">
                  Upload PDF or Image
                </p>
                <p className="mt-1 text-xs text-ink-muted">
                  Extracted markers require review &amp; confirmation
                </p>
                <input
                  type="file"
                  accept="application/pdf,image/jpeg,image/png,image/webp"
                  onChange={(e) => void handleUpload(e)}
                  disabled={uploading}
                  className="sr-only"
                />
              </label>
            </div>
          )}
        </CardBody>
      </Card>

      {activeReport ? (
        <div ref={editorRef}>
          <Card>
            <CardHeader
              title={activeReport.fileName}
              subtitle={`Report date: ${formatShortDate(activeReport.reportDate)} · Extraction method: ${activeReport.extractionMethod.toUpperCase()}`}
              action={
                <StatusBadge
                  tone={
                    activeReport.status === 'confirmed' ? 'success' : 'warning'
                  }
                >
                  {activeReport.status === 'confirmed'
                    ? 'Confirmed'
                    : 'Needs Confirmation'}
                </StatusBadge>
              }
            />
            <CardBody className="space-y-4">
              <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
                <div className="flex-1">
                  <label
                    htmlFor="report-doc-name"
                    className="block text-xs font-medium text-navy-900"
                  >
                    Document Name
                  </label>
                  <input
                    id="report-doc-name"
                    type="text"
                    value={editableFileName}
                    onChange={(e) => setEditableFileName(e.target.value)}
                    placeholder="Enter report name"
                    className="mt-1 w-full rounded-xl border border-border bg-white px-3.5 py-2 text-sm text-ink focus:border-sky-accent focus:outline-none"
                  />
                </div>
                <button
                  type="button"
                  onClick={handleAddMarkerRow}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-border bg-surface px-3.5 py-2 text-xs font-medium text-navy-900 transition-colors hover:bg-sky-soft"
                >
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Add Marker</span>
                </button>
              </div>

              {activeReport.warnings.length > 0 ? (
                <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800 dark:border-amber-500/35 dark:bg-amber-500/15 dark:text-amber-200">
                  {activeReport.warnings.map((w) => (
                    <p key={w}>{w}</p>
                  ))}
                </div>
              ) : null}

              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-border text-xs text-ink-muted">
                      <th className="py-2 pr-3">Marker</th>
                      <th className="py-2 pr-3">Measured Value</th>
                      <th className="py-2 pr-3">Unit</th>
                      <th className="py-2 pr-3">Reference Range</th>
                      <th className="py-2 pr-3">Confidence</th>
                      <th className="py-2 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border/70">
                    {editableMarkers.map((marker) => (
                      <tr key={marker.id}>
                        <td className="py-3 pr-3">
                          <input
                            type="text"
                            value={marker.markerName}
                            onChange={(e) =>
                              updateMarker(
                                marker.id,
                                'markerName',
                                e.target.value,
                              )
                            }
                            aria-label="Marker name"
                            className="w-36 rounded-lg border border-border px-2.5 py-1 text-xs font-medium text-navy-900 focus:border-sky-accent focus:outline-none"
                          />
                        </td>
                        <td className="py-3 pr-3">
                          <input
                            type="text"
                            value={marker.value ?? ''}
                            placeholder="null"
                            onChange={(e) =>
                              updateMarker(marker.id, 'value', e.target.value)
                            }
                            aria-label="Measured value"
                            className="w-24 rounded-lg border border-border px-2.5 py-1 text-xs focus:border-sky-accent focus:outline-none"
                          />
                        </td>
                        <td className="py-3 pr-3">
                          <input
                            type="text"
                            value={marker.unit ?? ''}
                            placeholder="unit"
                            onChange={(e) =>
                              updateMarker(marker.id, 'unit', e.target.value)
                            }
                            aria-label="Unit"
                            className="w-20 rounded-lg border border-border px-2.5 py-1 text-xs focus:border-sky-accent focus:outline-none"
                          />
                        </td>
                        <td className="py-3 pr-3">
                          <input
                            type="text"
                            value={marker.referenceRange ?? ''}
                            placeholder="not listed"
                            onChange={(e) =>
                              updateMarker(
                                marker.id,
                                'referenceRange',
                                e.target.value,
                              )
                            }
                            aria-label="Reference range"
                            className="w-28 rounded-lg border border-border px-2.5 py-1 text-xs focus:border-sky-accent focus:outline-none"
                          />
                        </td>
                        <td className="py-3 pr-3">
                          <StatusBadge
                            tone={marker.uncertain ? 'warning' : 'success'}
                          >
                            {marker.uncertain ? 'Verify' : 'Clear'}
                          </StatusBadge>
                        </td>
                        <td className="py-3 text-right">
                          <button
                            type="button"
                            onClick={() => handleRemoveMarkerRow(marker.id)}
                            title="Remove marker row"
                            className="inline-flex items-center justify-center rounded-lg p-1.5 text-ink-muted transition-colors hover:bg-rose-500/15 hover:text-rose-500"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                <p className="text-xs text-ink-muted">
                  Extracted values are informational only — consult a physician
                  for medical interpretation.
                </p>
                <button
                  type="button"
                  disabled={confirming}
                  onClick={() => void handleConfirm()}
                  className="inline-flex items-center gap-2 rounded-xl bg-brand-green px-4 py-2 text-sm font-medium text-white hover:bg-brand-green-dark disabled:opacity-60"
                >
                  <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                  <span>
                    {confirming
                      ? 'Saving...'
                      : 'Save & Confirm Report'}
                  </span>
                </button>
              </div>
            </CardBody>
          </Card>
        </div>
      ) : null}

      <Card>
        <CardHeader
          title="Laboratory Report History"
          subtitle="Rename, edit extracted markers, or delete saved reports"
          action={
            <FileText className="h-4 w-4 text-sky-accent dark:text-sky-300" />
          }
        />
        <CardBody>
          {reports.length === 0 ? (
            <p className="text-sm text-ink-muted">
              No reports uploaded yet.
            </p>
          ) : (
            <ul className="space-y-2.5">
              {reports.map((report) => {
                const isRenaming = renamingId === report.id
                const isConfirmingDelete = confirmDeleteId === report.id
                const isActive = activeReport?.id === report.id

                return (
                  <li
                    key={report.id}
                    className={`flex flex-col gap-3 rounded-xl border px-4 py-3 sm:flex-row sm:items-center sm:justify-between ${
                      isActive
                        ? 'border-brand-green/50 bg-brand-green-soft/20 dark:border-emerald-500/40 dark:bg-emerald-500/10'
                        : 'border-border bg-surface'
                    }`}
                  >
                    <div className="min-w-0 flex-1">
                      {isRenaming ? (
                        <div className="flex flex-wrap items-center gap-2">
                          <input
                            type="text"
                            value={renameDraft}
                            onChange={(e) => setRenameDraft(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') {
                                e.preventDefault()
                                void handleSaveRename(report.id)
                              } else if (e.key === 'Escape') {
                                setRenamingId(null)
                                setRenameDraft('')
                              }
                            }}
                            autoFocus
                            aria-label="New document name"
                            className="w-full max-w-xs rounded-lg border border-border px-2.5 py-1 text-sm text-ink focus:border-sky-accent focus:outline-none"
                          />
                          <button
                            type="button"
                            disabled={savingRename}
                            onClick={() => void handleSaveRename(report.id)}
                            className="inline-flex items-center gap-1 rounded-lg bg-brand-green px-2.5 py-1 text-xs font-medium text-white hover:bg-brand-green-dark disabled:opacity-60"
                          >
                            <Check className="h-3.5 w-3.5" />
                            <span>{savingRename ? 'Saving...' : 'Save'}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setRenamingId(null)
                              setRenameDraft('')
                            }}
                            className="inline-flex items-center gap-1 rounded-lg border border-border bg-card px-2.5 py-1 text-xs font-medium text-ink-muted hover:text-ink"
                          >
                            <X className="h-3.5 w-3.5" />
                            <span>Cancel</span>
                          </button>
                        </div>
                      ) : (
                        <>
                          <p className="truncate text-sm font-medium text-navy-900">
                            {report.fileName}
                          </p>
                          <p className="text-xs text-ink-muted">
                            {formatShortDate(report.reportDate)} ·{' '}
                            {report.markers.length} markers
                          </p>
                        </>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <StatusBadge
                        tone={
                          report.status === 'confirmed' ? 'success' : 'warning'
                        }
                      >
                        {report.status}
                      </StatusBadge>

                      <button
                        type="button"
                        onClick={() => selectReportForEdit(report, true)}
                        className="inline-flex items-center gap-1 rounded-lg border border-border bg-card px-2.5 py-1 text-xs font-medium text-sky-accent transition-colors hover:bg-sky-soft dark:text-sky-300"
                      >
                        <Pencil className="h-3 w-3" />
                        <span>Edit</span>
                      </button>

                      {!isRenaming ? (
                        <button
                          type="button"
                          onClick={() => {
                            setRenamingId(report.id)
                            setRenameDraft(report.fileName)
                            setConfirmDeleteId(null)
                          }}
                          className="inline-flex items-center gap-1 rounded-lg border border-border bg-card px-2.5 py-1 text-xs font-medium text-ink-muted transition-colors hover:bg-surface-high hover:text-navy-900"
                        >
                          <span>Rename</span>
                        </button>
                      ) : null}

                      {isConfirmingDelete ? (
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            disabled={deletingId === report.id}
                            onClick={() => void handleDeleteReport(report.id)}
                            className="inline-flex items-center gap-1 rounded-lg bg-rose-600 px-2.5 py-1 text-xs font-medium text-white hover:bg-rose-700 disabled:opacity-60"
                          >
                            {deletingId === report.id
                              ? 'Deleting...'
                              : 'Confirm Delete'}
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            className="rounded-lg border border-border bg-card px-2 py-1 text-xs text-ink-muted hover:text-ink"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => {
                            setConfirmDeleteId(report.id)
                            setRenamingId(null)
                          }}
                          title="Delete report"
                          className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1 text-xs font-medium text-rose-700 transition-colors hover:bg-rose-100 dark:border-rose-500/35 dark:bg-rose-500/15 dark:text-rose-300 dark:hover:bg-rose-500/25"
                        >
                          <Trash2 className="h-3 w-3" />
                          <span>Delete</span>
                        </button>
                      )}
                    </div>
                  </li>
                )
              })}
            </ul>
          )}
        </CardBody>
      </Card>

      {cameraOpen ? (
        <CameraCaptureModal
          title="Capture Laboratory Report"
          subtitle="Frame the lab report page clearly and take a photo"
          fileNamePrefix="lab-report"
          onCapture={(file) => {
            setCameraOpen(false)
            void processReportFile(file)
          }}
          onClose={() => setCameraOpen(false)}
        />
      ) : null}
    </div>
  )
}
