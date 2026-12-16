import { Prisma } from '@prisma/client'
import { prisma } from '../lib/prisma'

export const expenseRepository = {
  listByTrip(tripId: string) {
    return prisma.expense.findMany({
      where: { tripId },
      orderBy: { date: 'desc' },
    })
  },

  // total gastado por cada moneda, lo uso en el resumen
  sumByTrip(tripId: string) {
    return prisma.expense.groupBy({
      by: ['currency'],
      where: { tripId },
      _sum: { amount: true },
    })
  },

  create(tripId: string, data: Omit<Prisma.ExpenseCreateInput, 'trip'>) {
    return prisma.expense.create({
      data: { ...data, trip: { connect: { id: tripId } } },
    })
  },

  async update(id: string, tripId: string, data: Prisma.ExpenseUpdateInput) {
    const result = await prisma.expense.updateMany({
      where: { id, tripId },
      data,
    })
    if (result.count === 0) return null
    return prisma.expense.findUnique({ where: { id } })
  },

  deleteOwned(id: string, tripId: string) {
    return prisma.expense.deleteMany({ where: { id, tripId } })
  },
}
