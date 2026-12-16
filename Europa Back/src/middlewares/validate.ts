import type { NextFunction, Request, Response } from 'express'
import { ZodError, type ZodTypeAny } from 'zod'
import { BadRequest } from '../errors/httpError'

interface Schemas {
  body?: ZodTypeAny
  params?: ZodTypeAny
  query?: ZodTypeAny
}

// valida body, params y query con zod antes de pasar al controller.
// si esta todo bien reemplaza lo que vino por lo ya validado
export function validate(schemas: Schemas) {
  return (req: Request, _res: Response, next: NextFunction) => {
    try {
      if (schemas.body) req.body = schemas.body.parse(req.body)
      if (schemas.params) req.params = schemas.params.parse(req.params)
      if (schemas.query) Object.assign(req.query, schemas.query.parse(req.query))
      next()
    } catch (err) {
      if (err instanceof ZodError) {
        const messages = err.errors.map((e) => {
          const path = e.path.join('.')
          return path ? `${path}: ${e.message}` : e.message
        })
        return next(BadRequest(messages))
      }
      next(err)
    }
  }
}
