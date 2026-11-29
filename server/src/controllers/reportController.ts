import type { NextFunction, Response } from 'express'
import mongoose from 'mongoose'
import { extractLabReportWithAi } from '../integrations/aiServiceClient.js'
import { LabMarkerModel } from '../models/LabMarker.js'
import { LabReportModel } from '../models/LabReport.js'
import type { AuthenticatedRequest } from '../types/auth.js'
import { AppError } from '../utils/AppError.js'
import {
  confirmReportSchema,
  renameReportSchema,
} from '../validators/schemas.js'

export async function uploadReport(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const userId = req.user?.id
    if (!userId) throw new AppError(401, 'UNAUTHORIZED', 'Authentication required.')

    if (!req.file) {
      throw new AppError(400, 'MISSING_FILE', 'Laboratory report file is required.')
    }

    let extracted
    try {
      extracted = await extractLabReportWithAi(
        req.file.buffer,
        req.file.originalname,
        req.file.mimetype,
      )
    } catch {
      throw new AppError(
        503,
        'AI_SERVICE_UNAVAILABLE',
        'Laboratory extraction service is temporarily unavailable.',
      )
    }

    const report = await LabReportModel.create({
      userId,
      fileName: req.file.originalname,
      mimeType: req.file.mimetype,
      reportDate: extracted.reportDate ?? null,
      status: 'draft',
      extractionMethod: extracted.extractionMethod ?? 'pymupdf',
      warnings: extracted.warnings ?? [],
    })

    const createdMarkers = await LabMarkerModel.insertMany(
      (extracted.markers ?? []).map((m) => ({
        userId,
        reportId: report._id,
        markerName: m.markerName,
        value: m.value,
        unit: m.unit,
        referenceRange: m.referenceRange,
        uncertain: Boolean(m.uncertain),
        confirmed: false,
      })),
    )

    res.status(201).json({
      success: true,
      data: {
        report: {
          id: report.id,
          fileName: report.fileName,
          reportDate: report.reportDate,
          status: report.status,
          extractionMethod: report.extractionMethod,
          warnings: report.warnings,
          createdAt: report.createdAt.toISOString(),
          markers: createdMarkers.map((mk) => ({
            id: mk.id,
            markerName: mk.markerName,
            value: mk.value,
            unit: mk.unit,
            referenceRange: mk.referenceRange,
            uncertain: mk.uncertain,
            confirmed: mk.confirmed,
          })),
        },
      },
    })
  } catch (err) {
    next(err)
  }
}

export async function getReport(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const userId = req.user?.id
    const { id } = req.params
    if (!userId) throw new AppError(401, 'UNAUTHORIZED', 'Authentication required.')
    if (!mongoose.isValidObjectId(id)) {
      throw new AppError(400, 'INVALID_ID', 'Invalid report identifier.')
    }

    const report = await LabReportModel.findOne({ _id: id, userId })
    if (!report) {
      throw new AppError(404, 'NOT_FOUND', 'Laboratory report not found.')
    }

    const markers = await LabMarkerModel.find({ reportId: report._id, userId })

    res.status(200).json({
      success: true,
      data: {
        report: {
          id: report.id,
          fileName: report.fileName,
          reportDate: report.reportDate,
          status: report.status,
          extractionMethod: report.extractionMethod,
          warnings: report.warnings,
          createdAt: report.createdAt.toISOString(),
          markers: markers.map((mk) => ({
            id: mk.id,
            markerName: mk.markerName,
            value: mk.value,
            unit: mk.unit,
            referenceRange: mk.referenceRange,
            uncertain: mk.uncertain,
            confirmed: mk.confirmed,
          })),
        },
      },
    })
  } catch (err) {
    next(err)
  }
}

export async function confirmReport(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const userId = req.user?.id
    const { id } = req.params
    if (!userId) throw new AppError(401, 'UNAUTHORIZED', 'Authentication required.')
    if (!mongoose.isValidObjectId(id)) {
      throw new AppError(400, 'INVALID_ID', 'Invalid report identifier.')
    }

    const parsed = confirmReportSchema.parse(req.body)
    const report = await LabReportModel.findOne({ _id: id, userId })
    if (!report) {
      throw new AppError(404, 'NOT_FOUND', 'Laboratory report not found.')
    }

    const keepIds: mongoose.Types.ObjectId[] = []
    for (const marker of parsed.markers) {
      if (mongoose.isValidObjectId(marker.id)) {
        const updated = await LabMarkerModel.findOneAndUpdate(
          { _id: marker.id, reportId: report._id, userId },
          {
            $set: {
              markerName: marker.markerName,
              value: marker.value,
              unit: marker.unit,
              referenceRange: marker.referenceRange,
              uncertain: Boolean(marker.uncertain),
              confirmed: true,
            },
          },
          { new: true },
        )
        if (updated) {
          keepIds.push(updated._id)
        }
      } else {
        const created = await LabMarkerModel.create({
          userId,
          reportId: report._id,
          markerName: marker.markerName,
          value: marker.value,
          unit: marker.unit,
          referenceRange: marker.referenceRange,
          uncertain: Boolean(marker.uncertain),
          confirmed: true,
        })
        keepIds.push(created._id)
      }
    }

    await LabMarkerModel.deleteMany({
      reportId: report._id,
      userId,
      _id: { $nin: keepIds },
    })

    if (parsed.fileName) {
      report.fileName = parsed.fileName
    }
    report.status = 'confirmed'
    await report.save()

    const updatedMarkers = await LabMarkerModel.find({
      reportId: report._id,
      userId,
    })

    res.status(200).json({
      success: true,
      data: {
        report: {
          id: report.id,
          fileName: report.fileName,
          reportDate: report.reportDate,
          status: report.status,
          extractionMethod: report.extractionMethod,
          warnings: report.warnings,
          createdAt: report.createdAt.toISOString(),
          markers: updatedMarkers.map((mk) => ({
            id: mk.id,
            markerName: mk.markerName,
            value: mk.value,
            unit: mk.unit,
            referenceRange: mk.referenceRange,
            uncertain: mk.uncertain,
            confirmed: mk.confirmed,
          })),
        },
      },
    })
  } catch (err) {
    next(err)
  }
}

export async function renameReport(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const userId = req.user?.id
    const { id } = req.params
    if (!userId) throw new AppError(401, 'UNAUTHORIZED', 'Authentication required.')
    if (!mongoose.isValidObjectId(id)) {
      throw new AppError(400, 'INVALID_ID', 'Invalid report identifier.')
    }

    const parsed = renameReportSchema.parse(req.body)
    const report = await LabReportModel.findOneAndUpdate(
      { _id: id, userId },
      { $set: { fileName: parsed.fileName } },
      { new: true },
    )
    if (!report) {
      throw new AppError(404, 'NOT_FOUND', 'Laboratory report not found.')
    }

    const markers = await LabMarkerModel.find({ reportId: report._id, userId })

    res.status(200).json({
      success: true,
      data: {
        report: {
          id: report.id,
          fileName: report.fileName,
          reportDate: report.reportDate,
          status: report.status,
          extractionMethod: report.extractionMethod,
          warnings: report.warnings,
          createdAt: report.createdAt.toISOString(),
          markers: markers.map((mk) => ({
            id: mk.id,
            markerName: mk.markerName,
            value: mk.value,
            unit: mk.unit,
            referenceRange: mk.referenceRange,
            uncertain: mk.uncertain,
            confirmed: mk.confirmed,
          })),
        },
      },
    })
  } catch (err) {
    next(err)
  }
}

export async function deleteReport(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const userId = req.user?.id
    const { id } = req.params
    if (!userId) throw new AppError(401, 'UNAUTHORIZED', 'Authentication required.')
    if (!mongoose.isValidObjectId(id)) {
      throw new AppError(400, 'INVALID_ID', 'Invalid report identifier.')
    }

    const report = await LabReportModel.findOneAndDelete({ _id: id, userId })
    if (!report) {
      throw new AppError(404, 'NOT_FOUND', 'Laboratory report not found.')
    }

    await LabMarkerModel.deleteMany({ reportId: report._id, userId })

    res.status(200).json({
      success: true,
      data: {
        deletedId: report.id,
      },
    })
  } catch (err) {
    next(err)
  }
}
