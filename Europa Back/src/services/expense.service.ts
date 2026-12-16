import { expenseRepository } from '../repositories/expense.repository'
import { tripService } from './trip.service'
import { NotFound } from '../errors/httpError'
import type { CreateExpenseInput, UpdateExpenseInput } from '../dtos/expense.dto'

export const expenseService = {
  async list(tripId: string, userId: string) {
    await tripService.assertOwnership(tripId, userId)
    return expenseRepository.listByTrip(tripId)
  },

  async summary(tripId: string, userId: string) {
    await tripService.assertOwnership(tripId, userId)
    const grouped = await expenseRepository.sumByTrip(tripId)
    return grouped.map((g) => ({
      currency: g.currency,
      // prisma devuelve Decimal, lo paso a number para el front
      total: Number(g._sum.amount ?? 0),
    }))
  },

  async create(tripId: string, userId: string, input: CreateExpenseInput) {
    await tripService.assertOwnership(tripId, userId)
    return expenseRepository.create(tripId, input)
  },

  async update(id: string, tripId: string, userId: string, input: UpdateExpenseInput) {
    await tripService.assertOwnership(tripId, userId)
    const updated = await expenseRepository.update(id, tripId, input)
    if (!updated) throw NotFound('Gasto no encontrado')
    return updated
  },

  async remove(id: string, tripId: string, userId: string) {
    await tripService.assertOwnership(tripId, userId)
    const result = await expenseRepository.deleteOwned(id, tripId)
    if (result.count === 0) throw NotFound('Gasto no encontrado')
  },
}
