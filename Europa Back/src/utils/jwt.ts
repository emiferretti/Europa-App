import jwt, { type SignOptions } from 'jsonwebtoken'
import { env } from '../config/env'

export interface JwtPayload {
  sub: string // id del usuario
  email: string
}

// fijo el algoritmo, el emisor y el destinatario: un token firmado de otra
// forma (por ej. con "alg": "none") o para otra app se rechaza
const ALGORITHM = 'HS256'
const ISSUER = 'europa-back'
const AUDIENCE = 'europa-front'

export function signToken(payload: JwtPayload): string {
  return jwt.sign(payload, env.JWT_SECRET, {
    algorithm: ALGORITHM,
    issuer: ISSUER,
    audience: AUDIENCE,
    expiresIn: env.JWT_EXPIRES_IN,
  } as SignOptions)
}

export function verifyToken(token: string): JwtPayload {
  const decoded = jwt.verify(token, env.JWT_SECRET, {
    algorithms: [ALGORITHM],
    issuer: ISSUER,
    audience: AUDIENCE,
  })

  // chequeo que el contenido tenga la forma esperada antes de usarlo
  if (
    typeof decoded !== 'object' ||
    decoded === null ||
    typeof decoded.sub !== 'string' ||
    typeof (decoded as { email?: unknown }).email !== 'string'
  ) {
    throw new Error('Token con formato invalido')
  }

  return { sub: decoded.sub, email: (decoded as { email: string }).email }
}
