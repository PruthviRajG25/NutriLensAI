import type { NextFunction, Response } from 'express'
import jwt from 'jsonwebtoken'
import { env } from '../config/env.js'
import type { AuthenticatedRequest } from '../types/auth.js'
import { AppError } from '../utils/AppError.js'

interface JwtPayload {
  sub: string
  email: string
}

export function requireAuth(
  req: AuthenticatedRequest,
  _res: Response,
  next: NextFunction,
): void {
  const header = req.headers.authorization
  if (!header || !header.startsWith('Bearer ')) {
    next(new AppError(401, 'UNAUTHORIZED', 'Authentication required.'))
    return
  }

  const token = header.slice('Bearer '.length).trim()
  if (!token) {
    next(new AppError(401, 'UNAUTHORIZED', 'Authentication token missing.'))
    return
  }

  try {
    const decoded = jwt.verify(token, env.jwtSecret, {
      algorithms: ['HS256'],
    }) as JwtPayload

    if (!decoded.sub || !decoded.email) {
      next(new AppError(401, 'INVALID_TOKEN', 'Invalid authentication token.'))
      return
    }

    req.user = { id: decoded.sub, email: decoded.email }
    next()
  } catch {
    next(
      new AppError(
        401,
        'INVALID_TOKEN',
        'Session expired or token is invalid.',
      ),
    )
  }
}
