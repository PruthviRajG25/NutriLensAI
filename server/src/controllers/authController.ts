import bcrypt from 'bcrypt'
import type { NextFunction, Request, Response } from 'express'
import jwt, { type SignOptions } from 'jsonwebtoken'
import { env } from '../config/env.js'
import { HealthProfileModel } from '../models/HealthProfile.js'
import { UserModel } from '../models/User.js'
import { AppError } from '../utils/AppError.js'
import { loginSchema, registerSchema } from '../validators/schemas.js'

const BCRYPT_ROUNDS = 12

function signAccessToken(userId: string, email: string): string {
  const options: SignOptions = {
    algorithm: 'HS256',
    expiresIn: env.jwtExpiresIn as SignOptions['expiresIn'],
  }
  return jwt.sign({ sub: userId, email }, env.jwtSecret, options)
}

export async function register(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const parsed = registerSchema.parse(req.body)
    const normalizedEmail = parsed.email.toLowerCase()

    const existing = await UserModel.findOne({ email: normalizedEmail })
    if (existing) {
      throw new AppError(
        409,
        'EMAIL_EXISTS',
        'An account with this email already exists.',
      )
    }

    const passwordHash = await bcrypt.hash(parsed.password, BCRYPT_ROUNDS)
    const user = await UserModel.create({
      name: parsed.name,
      email: normalizedEmail,
      passwordHash,
    })

    await HealthProfileModel.create({ userId: user._id })

    const token = signAccessToken(user.id, user.email)
    res.status(201).json({
      success: true,
      data: {
        token,
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
        },
      },
    })
  } catch (err) {
    next(err)
  }
}

export async function login(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const parsed = loginSchema.parse(req.body)
    const normalizedEmail = parsed.email.toLowerCase()

    const user = await UserModel.findOne({ email: normalizedEmail }).select(
      '+passwordHash',
    )
    if (!user) {
      throw new AppError(401, 'INVALID_CREDENTIALS', 'Invalid email or password.')
    }

    const matches = await bcrypt.compare(parsed.password, user.passwordHash)
    if (!matches) {
      throw new AppError(401, 'INVALID_CREDENTIALS', 'Invalid email or password.')
    }

    const token = signAccessToken(user.id, user.email)
    res.status(200).json({
      success: true,
      data: {
        token,
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
        },
      },
    })
  } catch (err) {
    next(err)
  }
}
