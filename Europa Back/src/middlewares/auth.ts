import type { NextFunction, Request, Response } from 'express'
import { verifyToken } from '../utils/jwt'
import { Unauthorized } from '../errors/httpError'

// chequea el token que viene en Authorization: Bearer ...
// si esta ok guarda el usuario en req.user, si no devuelve 401
export function requireAuth(req: Request, _res: Response, next: NextFunction) {
  const header = req.headers.authorization

  if (!header || !header.startsWith('Bearer ')) {
    return next(Unauthorized('Falta el token de autenticacion'))
  }

  const token = header.slice('Bearer '.length).trim()

  try {
    const payload = verifyToken(token)
    req.user = { id: payload.sub, email: payload.email }
    next()
  } catch {
    next(Unauthorized('Token invalido o expirado'))
  }
}
