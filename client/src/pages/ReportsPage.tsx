import {
  AlertCircle,
  CheckCircle2,
  FileText,
  Loader2,
  Upload,
} from 'lucide-react'
import { useEffect, useState, type ChangeEvent } from 'react'
import { Card, CardBody, CardHeader } from '../components/ui/Card'
import { StatePanel } from '../components/ui/StatePanel'
import { StatusBadge } from '../components/ui/StatusBadge'
import {
  confirmLabReport,
  fetchTrackingTrends,
  uploadLabReport,
} from '../services/nutriDataService'
import type { LabMarker, LabReport } from '../types/api'
import { formatShortDate } from '../utils/healthCalculations'

export function ReportsPage() {
  const [reports, setReports] = useState<LabReport[]>([])
  const [activeReport, setActiveReport] = useState<LabReport | null>(null)
  const [editableMarkers, setEditableMarkers] = useState<LabMarker[]>([])

  const [loading, setLoading] = useState(true)
  const [uploading, setUploading] = useState(false)
  const [confirming, setConfirming] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let active = true
    async function load() {
      try {
        const trends = await fetchTrackingTrends('all')
        if (!active) return
        setReports(trends.recentReports)
        if (trends.recentReports.length > 0) {
          setActiveReport(trends.recentReports[0])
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

  async function handleUpload(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return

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
    try {
      const report = await uploadLabReport(file)
      setReports((prev) => [report, ...prev])
      setActiveReport(report)
      setEditableMarkers(report.markers)
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Failed to extract lab report.',
      )
    } finally {
      setUploading(false)
    }
  }

  function updateMarker(
    id: string,
    field: 'value' | 'unit' | 'referenceRange',
    val: string,
  ) {
    setEditableMarkers((prev) =>
      prev.map((m) =>
        m.id === id ? { ...m, [field]: val.trim() === '' ? null : val } : m,
      ),
    )
  }

  async function handleConfirm() {
    if (!activeReport) return
    setConfirming(true)
    setError(null)
    try {
      const updated = await confirmLabReport(activeReport.id, editableMarkers)
      setActiveReport(updated)
      setEditableMarkers(updated.markers)
      setReports((prev) =>
        prev.map((r) => (r.id === updated.id ? updated : r)),
      )
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to confirm report.',
      )
    } finally {
      setConfirming(false)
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

          <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-border bg-surface px-6 py-8 text-center transition-colors hover:border-brand-green hover:bg-brand-green-soft/30">
            {uploading ? (
              <>
                <Loader2 className="h-8 w-8 animate-spin text-brand-green-dark" />
                <p className="mt-2 text-sm font-medium text-navy-900">
                  Extracting markers from report...
                </p>
              </>
            ) : (
              <>
                <Upload className="h-8 w-8 text-brand-green-dark" />
                <p className="mt-2 text-sm font-medium text-navy-900">
                  Upload PDF or scanned image lab report
                </p>
                <p className="mt-1 text-xs text-ink-muted">
                  Extracted markers require user review and confirmation
                </p>
              </>
            )}
            <input
              type="file"
              accept="application/pdf,image/jpeg,image/png,image/webp"
              onChange={(e) => void handleUpload(e)}
              disabled={uploading}
              className="sr-only"
            />
          </label>
        </CardBody>
      </Card>

      {activeReport ? (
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
                    <th className="py-2">Confidence</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/70">
                  {editableMarkers.map((marker) => (
                    <tr key={marker.id}>
                      <td className="py-3 pr-3 font-medium text-navy-900">
                        {marker.markerName}
                      </td>
                      <td className="py-3 pr-3">
                        <input
                          type="text"
                          value={marker.value ?? ''}
                          placeholder="null"
                          onChange={(e) =>
                            updateMarker(marker.id, 'value', e.target.value)
                          }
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
                          className="w-28 rounded-lg border border-border px-2.5 py-1 text-xs focus:border-sky-accent focus:outline-none"
                        />
                      </td>
                      <td className="py-3">
                        <StatusBadge
                          tone={marker.uncertain ? 'warning' : 'success'}
                        >
                          {marker.uncertain ? 'Verify' : 'Clear'}
                        </StatusBadge>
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
                  {confirming ? 'Saving...' : 'Confirm Report Markers'}
                </span>
              </button>
            </div>
          </CardBody>
        </Card>
      ) : null}

      <Card>
        <CardHeader
          title="Laboratory Report History"
          subtitle="Select any report to inspect or edit extracted markers"
          action={<FileText className="h-4 w-4 text-sky-accent" />}
        />
        <CardBody>
          {reports.length === 0 ? (
            <p className="text-sm text-ink-muted">
              No reports uploaded yet.
            </p>
          ) : (
            <ul className="space-y-2.5">
              {reports.map((report) => (
                <li
                  key={report.id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-border bg-surface px-4 py-3"
                >
                  <div>
                    <p className="text-sm font-medium text-navy-900">
                      {report.fileName}
                    </p>
                    <p className="text-xs text-ink-muted">
                      {formatShortDate(report.reportDate)} ·{' '}
                      {report.markers.length} markers
                    </p>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <StatusBadge
                      tone={
                        report.status === 'confirmed' ? 'success' : 'warning'
                      }
                    >
                      {report.status}
                    </StatusBadge>
                    <button
                      type="button"
                      onClick={() => {
                        setActiveReport(report)
                        setEditableMarkers(report.markers)
                      }}
                      className="text-xs font-medium text-sky-accent hover:underline"
                    >
                      View
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </CardBody>
      </Card>
    </div>
  )
}
