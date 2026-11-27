import type { NextFunction, Response } from 'express'
import { HealthProfileModel } from '../models/HealthProfile.js'
import { TrackingEntryModel } from '../models/TrackingEntry.js'
import type { AuthenticatedRequest } from '../types/auth.js'
import { AppError } from '../utils/AppError.js'
import { calculateBmi } from '../utils/healthLogic.js'
import { bmiSchema, updateProfileSchema } from '../validators/schemas.js'

export async function getProfile(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const userId = req.user?.id
    if (!userId) throw new AppError(401, 'UNAUTHORIZED', 'Authentication required.')

    let profile = await HealthProfileModel.findOne({ userId })
    if (!profile) {
      profile = await HealthProfileModel.create({ userId })
    }

    res.status(200).json({
      success: true,
      data: {
        age: profile.age,
        heightCm: profile.heightCm,
        weightKg: profile.weightKg,
        activityLevel: profile.activityLevel,
        dietaryPreferences: profile.dietaryPreferences,
        allergies: profile.allergies,
        healthGoals: profile.healthGoals,
        updatedAt: profile.updatedAt.toISOString(),
      },
    })
  } catch (err) {
    next(err)
  }
}

export async function updateProfile(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const userId = req.user?.id
    if (!userId) throw new AppError(401, 'UNAUTHORIZED', 'Authentication required.')

    const parsed = updateProfileSchema.parse(req.body)

    const profile = await HealthProfileModel.findOneAndUpdate(
      { userId },
      { $set: parsed },
      { new: true, upsert: true, runValidators: true },
    )

    res.status(200).json({
      success: true,
      data: {
        age: profile.age,
        heightCm: profile.heightCm,
        weightKg: profile.weightKg,
        activityLevel: profile.activityLevel,
        dietaryPreferences: profile.dietaryPreferences,
        allergies: profile.allergies,
        healthGoals: profile.healthGoals,
        updatedAt: profile.updatedAt.toISOString(),
      },
    })
  } catch (err) {
    next(err)
  }
}

export async function recordBmi(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const userId = req.user?.id
    if (!userId) throw new AppError(401, 'UNAUTHORIZED', 'Authentication required.')

    const parsed = bmiSchema.parse(req.body)
    const computed = calculateBmi(parsed.heightCm, parsed.weightKg)

    await HealthProfileModel.findOneAndUpdate(
      { userId },
      { $set: { heightCm: parsed.heightCm, weightKg: parsed.weightKg } },
      { upsert: true },
    )

    const entry = await TrackingEntryModel.create({
      userId,
      type: 'bmi',
      heightCm: parsed.heightCm,
      weightKg: parsed.weightKg,
      bmi: computed.bmi,
      category: computed.category,
      recordedAt: new Date(),
    })

    res.status(200).json({
      success: true,
      data: {
        bmi: computed.bmi,
        category: computed.category,
        disclaimer: computed.disclaimer,
        recordedAt: entry.recordedAt.toISOString(),
      },
    })
  } catch (err) {
    next(err)
  }
}
