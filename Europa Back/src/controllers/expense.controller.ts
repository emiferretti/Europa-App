import type { Request, Response } from 'express'
import { expenseService } from '../services/expense.service'
import { asyncHandler } from '../utils/asyncHandler'
import { ok } from '../utils/result'

export const expenseController = {
  list: asyncHandler(async (req: Request, res: Response) => {
    const expenses = await expenseService.list(req.params.tripId, req.user!.id)
    res.json(ok(expenses))
  }),

  summary: asyncHandler(async (req: Request, res: Response) => {
    const summary = await expenseService.summary(req.params.tripId, req.user!.id)
    res.json(ok(summary))
  }),

  create: asyncHandler(async (req: Request, res: Response) => {
    const expense = await expenseService.create(req.params.tripId, req.user!.id, req.body)
    res.status(201).json(ok(expense))
  }),

  update: asyncHandler(async (req: Request, res: Response) => {
    const expense = await expenseService.update(
      req.params.id,
      req.params.tripId,
      req.user!.id,
      req.body,
    )
    res.json(ok(expense))
  }),

  remove: asyncHandler(async (req: Request, res: Response) => {
    await expenseService.remove(req.params.id, req.params.tripId, req.user!.id)
    res.json(ok({ deleted: true }))
  }),
}
