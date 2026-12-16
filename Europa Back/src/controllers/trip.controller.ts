import type { Request, Response } from 'express'
import { tripService } from '../services/trip.service'
import { asyncHandler } from '../utils/asyncHandler'
import { ok } from '../utils/result'

export const tripController = {
  list: asyncHandler(async (req: Request, res: Response) => {
    const trips = await tripService.list(req.user!.id)
    res.json(ok(trips))
  }),

  get: asyncHandler(async (req: Request, res: Response) => {
    const trip = await tripService.get(req.params.id, req.user!.id)
    res.json(ok(trip))
  }),

  create: asyncHandler(async (req: Request, res: Response) => {
    const trip = await tripService.create(req.user!.id, req.body)
    res.status(201).json(ok(trip))
  }),

  update: asyncHandler(async (req: Request, res: Response) => {
    const trip = await tripService.update(req.params.id, req.user!.id, req.body)
    res.json(ok(trip))
  }),

  remove: asyncHandler(async (req: Request, res: Response) => {
    await tripService.remove(req.params.id, req.user!.id)
    res.json(ok({ deleted: true }))
  }),
}
