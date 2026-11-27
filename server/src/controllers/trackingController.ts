import type { NextFunction, Response } from 'express'
import { LabMarkerModel } from '../models/LabMarker.js'
import { LabReportModel } from '../models/LabReport.js'
import { LabelScanModel } from '../models/LabelScan.js'
import { TrackingEntryModel } from '../models/TrackingEntry.js'
import type { AuthenticatedRequest } from '../types/auth.js'
import { AppError } from '../utils/AppError.js'

export async function getTrends(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const userId = req.user?.id
    if (!userId) throw new AppError(401, 'UNAUTHORIZED', 'Authentication required.')

    const range = String(req.query.range ?? 'all')
    const dateFilter: Record<string, Date> = {}
    if (range === '30d' || range === '90d') {
      const days = range === '30d' ? 30 : 90
      dateFilter.$gte = new Date(Date.now() - days * 24 * 60 * 60 * 1000)
    }

    const entryQuery =
      Object.keys(dateFilter).length > 0
        ? { userId, recordedAt: dateFilter }
        : { userId }

    const [entries, scans, reports] = await Promise.all([
      TrackingEntryModel.find(entryQuery).sort({ recordedAt: 1 }).limit(100),
      LabelScanModel.find({ userId }).sort({ createdAt: -1 }).limit(20),
      LabReportModel.find({ userId }).sort({ createdAt: -1 }).limit(20),
    ])

    const reportIds = reports.map((r) => r._id)
    const markers =
      reportIds.length > 0
        ? await LabMarkerModel.find({ reportId: { $in: reportIds }, userId })
        : []

    const markersByReport = new Map<string, typeof markers>()
    for (const mk of markers) {
      const key = mk.reportId.toString()
      const list = markersByReport.get(key) ?? []
      list.push(mk)
      markersByReport.set(key, list)
    }

    const historyPoints = entries.map((e) => ({
      id: e.id,
      date: e.recordedAt.toISOString().slice(0, 10),
      weightKg: e.weightKg,
      bmi: e.bmi,
      category: e.category,
    }))

    res.status(200).json({
      success: true,
      data: {
        bmiHistory: historyPoints,
        weightHistory: historyPoints,
        recentScans: scans.map((s) => ({
          id: s.id,
          source: s.source ?? 'ocr',
          barcode: s.barcode ?? null,
          status: s.status,
          extractedNutrition: s.extractedNutrition,
          confirmedNutrition: s.confirmedNutrition,
          micronutrients: s.micronutrients ?? null,
          ingredients: s.ingredients,
          allergens: s.allergens,
          scoreBreakdown: s.scoreBreakdown,
          confidence: s.confidence,
          warnings: s.warnings,
          createdAt: s.createdAt.toISOString(),
        })),
        recentReports: reports.map((r) => ({
          id: r.id,
          fileName: r.fileName,
          reportDate: r.reportDate,
          status: r.status,
          extractionMethod: r.extractionMethod,
          warnings: r.warnings,
          createdAt: r.createdAt.toISOString(),
          markers: (markersByReport.get(r.id) ?? []).map((mk) => ({
            id: mk.id,
            markerName: mk.markerName,
            value: mk.value,
            unit: mk.unit,
            referenceRange: mk.referenceRange,
            uncertain: mk.uncertain,
            confirmed: mk.confirmed,
          })),
        })),
      },
    })
  } catch (err) {
    next(err)
  }
}
