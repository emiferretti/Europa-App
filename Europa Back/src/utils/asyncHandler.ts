import type { NextFunction, Request, Response } from 'express'

// para no poner try/catch en cada controller: si algo falla
// lo manda directo al middleware de errores
type AsyncController = (req: Request, res: Response, next: NextFunction) => Promise<unknown>

export function asyncHandler(fn: AsyncController) {
  return (req: Request, res: Response, next: NextFunction) => {
    fn(req, res, next).catch(next)
  }
}
