import { Prisma } from '@prisma/client'
import { prisma } from '../lib/prisma'

export const itineraryRepository = {
  listByTrip(tripId: string) {
    return prisma.itineraryItem.findMany({
      where: { tripId },
      orderBy: [{ date: 'asc' }, { order: 'asc' }],
    })
  },

  create(tripId: string, data: Omit<Prisma.ItineraryItemCreateInput, 'trip'>) {
    return prisma.itineraryItem.create({
      data: { ...data, trip: { connect: { id: tripId } } },
    })
  },

  // solo actualiza si el item es de ese viaje
  async update(id: string, tripId: string, data: Prisma.ItineraryItemUpdateInput) {
    const result = await prisma.itineraryItem.updateMany({
      where: { id, tripId },
      data,
    })
    if (result.count === 0) return null
    return prisma.itineraryItem.findUnique({ where: { id } })
  },

  deleteOwned(id: string, tripId: string) {
    return prisma.itineraryItem.deleteMany({ where: { id, tripId } })
  },
}
