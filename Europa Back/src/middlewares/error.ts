import type { NextFunction, Request, Response } from 'express'
import { Prisma } from '@prisma/client'
import { HttpError } from '../errors/httpError'
import { fail } from '../utils/result'
import { isProd } from '../config/env'

// aca caen todos los errores y se devuelven con el mismo formato.
// en produccion no muestro el mensaje real para no dar info de mas
export function errorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction,
) {
  if (err instanceof HttpError) {
    return res.status(err.statusCode).json(fail(err.errors))
  }

  // P2002 = dato repetido (por ej. un email ya usado)
  if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === 'P2002') {
    return res.status(409).json(fail('Ya existe un registro con esos datos'))
  }

  // P2025 = no encontro el registro
  if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === 'P2025') {
    return res.status(404).json(fail('Recurso no encontrado'))
  }

  console.error('Error no controlado:', err)
  const message = isProd ? 'Error interno del servidor' : String((err as Error)?.message ?? err)
  return res.status(500).json(fail(message))
}

// cualquier ruta que no exista
export function notFoundHandler(_req: Request, res: Response) {
  res.status(404).json(fail('Ruta no encontrada'))
}
