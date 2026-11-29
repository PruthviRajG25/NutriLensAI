import type { NextFunction, Response } from 'express'
import mongoose from 'mongoose'
import { extractFoodLabelWithAi } from '../integrations/aiServiceClient.js'
import { lookupBarcodeProduct } from '../integrations/openFoodFactsClient.js'
import { LabelScanModel, type ILabelScan } from '../models/LabelScan.js'
import { ProductModel } from '../models/Product.js'
import type { AuthenticatedRequest } from '../types/auth.js'
import { AppError } from '../utils/AppError.js'
import { calculateNutritionScore } from '../utils/healthLogic.js'
import {
  barcodeLookupSchema,
  compareScansSchema,
  confirmScanSchema,
} from '../validators/schemas.js'

function toScanDto(scan: ILabelScan) {
  return {
    id: scan.id,
    source: scan.source ?? 'ocr',
    barcode: scan.barcode ?? null,
    status: scan.status,
    extractedNutrition: scan.extractedNutrition,
    confirmedNutrition: scan.confirmedNutrition,
    micronutrients: scan.micronutrients ?? null,
    ingredients: scan.ingredients,
    allergens: scan.allergens,
    scoreBreakdown: scan.scoreBreakdown,
    confidence: scan.confidence,
    warnings: scan.warnings,
    createdAt: scan.createdAt.toISOString(),
  }
}

export async function uploadScan(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const userId = req.user?.id
    if (!userId) throw new AppError(401, 'UNAUTHORIZED', 'Authentication required.')

    if (!req.file) {
      throw new AppError(400, 'MISSING_FILE', 'Food-label image file is required.')
    }

    let extracted
    try {
      extracted = await extractFoodLabelWithAi(
        req.file.buffer,
        req.file.originalname,
        req.file.mimetype,
      )
    } catch {
      throw new AppError(
        503,
        'AI_SERVICE_UNAVAILABLE',
        'Food-label OCR service is temporarily unavailable. Please verify AI service status and try again.',
      )
    }

    const scan = await LabelScanModel.create({
      userId,
      source: 'ocr',
      barcode: null,
      status: 'draft',
      extractedNutrition: extracted.extractedNutrition,
      confirmedNutrition: null,
      micronutrients: null,
      ingredients: extracted.ingredients ?? [],
      allergens: extracted.allergens ?? [],
      scoreBreakdown: null,
      confidence: extracted.confidence ?? null,
      warnings: extracted.warnings ?? [],
    })

    res.status(201).json({
      success: true,
      data: { scan: toScanDto(scan) },
    })
  } catch (err) {
    next(err)
  }
}

export async function lookupBarcode(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const userId = req.user?.id
    if (!userId) throw new AppError(401, 'UNAUTHORIZED', 'Authentication required.')

    const parsed = barcodeLookupSchema.parse(req.body)
    const mapped = await lookupBarcodeProduct(parsed.barcode)

    const scan = await LabelScanModel.create({
      userId,
      source: 'barcode',
      barcode: mapped.barcode,
      status: 'draft',
      extractedNutrition: mapped.extractedNutrition,
      confirmedNutrition: null,
      micronutrients: mapped.micronutrients,
      ingredients: mapped.ingredients,
      allergens: mapped.allergens,
      scoreBreakdown: null,
      confidence: 1.0,
      warnings: mapped.warnings,
    })

    res.status(201).json({
      success: true,
      data: { scan: toScanDto(scan) },
    })
  } catch (err) {
    next(err)
  }
}

export async function getScan(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const userId = req.user?.id
    const { id } = req.params
    if (!userId) throw new AppError(401, 'UNAUTHORIZED', 'Authentication required.')
    if (!mongoose.isValidObjectId(id)) {
      throw new AppError(400, 'INVALID_ID', 'Invalid scan identifier.')
    }

    const scan = await LabelScanModel.findOne({ _id: id, userId })
    if (!scan) {
      throw new AppError(404, 'NOT_FOUND', 'Food scan not found.')
    }

    res.status(200).json({
      success: true,
      data: { scan: toScanDto(scan) },
    })
  } catch (err) {
    next(err)
  }
}

export async function confirmScan(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const userId = req.user?.id
    const { id } = req.params
    if (!userId) throw new AppError(401, 'UNAUTHORIZED', 'Authentication required.')
    if (!mongoose.isValidObjectId(id)) {
      throw new AppError(400, 'INVALID_ID', 'Invalid scan identifier.')
    }

    const parsed = confirmScanSchema.parse(req.body)
    const scan = await LabelScanModel.findOne({ _id: id, userId })
    if (!scan) {
      throw new AppError(404, 'NOT_FOUND', 'Food scan not found.')
    }

    const breakdown = calculateNutritionScore(parsed.confirmedNutrition)

    scan.status = 'confirmed'
    scan.confirmedNutrition = parsed.confirmedNutrition
    if (parsed.micronutrients) {
      scan.micronutrients = parsed.micronutrients
    }
    scan.scoreBreakdown = breakdown
    await scan.save()

    await ProductModel.findOneAndUpdate(
      { scanId: scan._id, userId },
      {
        $set: {
          name: parsed.confirmedNutrition.productName ?? 'Unnamed Product',
          servingSize: parsed.confirmedNutrition.servingSize,
          score: breakdown.score,
          grade: breakdown.grade,
        },
      },
      { upsert: true },
    )

    res.status(200).json({
      success: true,
      data: { scan: toScanDto(scan) },
    })
  } catch (err) {
    next(err)
  }
}

export async function compareScans(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const userId = req.user?.id
    if (!userId) throw new AppError(401, 'UNAUTHORIZED', 'Authentication required.')

    const parsed = compareScansSchema.parse(req.body)
    const validIds = parsed.scanIds.filter((id) => mongoose.isValidObjectId(id))
    if (validIds.length < 2) {
      throw new AppError(400, 'INVALID_IDS', 'Provide at least two valid scan IDs.')
    }

    const scans = await LabelScanModel.find({
      _id: { $in: validIds },
      userId,
      status: 'confirmed',
    })

    if (scans.length < 2) {
      throw new AppError(
        404,
        'SCANS_NOT_FOUND',
        'At least two confirmed scans belonging to your account are required.',
      )
    }

    const sorted = [...scans].sort(
      (a, b) =>
        (b.scoreBreakdown?.score ?? 0) - (a.scoreBreakdown?.score ?? 0),
    )
    const winner = sorted[0]
    const winnerName =
      winner.confirmedNutrition?.productName ??
      winner.extractedNutrition.productName ??
      'Top product'

    res.status(200).json({
      success: true,
      data: {
        scans: scans.map(toScanDto),
        winnerScanId: winner.id,
        summary: `${winnerName} scored highest (${winner.scoreBreakdown?.score ?? 0}/100) based on sugar, sodium, saturated fat, and protein balance.`,
      },
    })
  } catch (err) {
    next(err)
  }
}
