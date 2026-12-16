import type { Request, Response } from 'express'
import { itineraryService } from '../services/itinerary.service'
import { asyncHandler } from '../utils/asyncHandler'
import { ok } from '../utils/result'

export const itineraryController = {
  list: asyncHandler(async (req: Request, res: Response) => {
    const items = await itineraryService.list(req.params.tripId, req.user!.id)
    res.json(ok(items))
  }),

  create: asyncHandler(async (req: Request, res: Response) => {
    const item = await itineraryService.create(req.params.tripId, req.user!.id, req.body)
    res.status(201).json(ok(item))
  }),

  update: asyncHandler(async (req: Request, res: Response) => {
    const item = await itineraryService.update(
      req.params.id,
      req.params.tripId,
      req.user!.id,
      req.body,
    )
    res.json(ok(item))
  }),

  remove: asyncHandler(async (req: Request, res: Response) => {
    await itineraryService.remove(req.params.id, req.params.tripId, req.user!.id)
    res.json(ok({ deleted: true }))
  }),
}
