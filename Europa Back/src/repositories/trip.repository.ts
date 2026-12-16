import { Prisma } from '@prisma/client'
import { prisma } from '../lib/prisma'
import type { CreateTripInput, UpdateTripInput } from '../dtos/trip.dto'

// cities lo guardo como texto JSON (quedo asi de cuando usaba sqlite).
// con estas funciones la api igual recibe y devuelve un array
function serializeCities(cities: string[]): string {
  return JSON.stringify(cities)
}

function decode<T extends { cities: string }>(trip: T): Omit<T, 'cities'> & { cities: string[] }
function decode<T extends { cities: string }>(trip: T | null): (Omit<T, 'cities'> & { cities: string[] }) | null
function decode<T extends { cities: string }>(trip: T | null) {
  if (!trip) return null
  let cities: string[] = []
  try {
    const parsed = JSON.parse(trip.cities)
    if (Array.isArray(parsed)) cities = parsed
  } catch {
    cities = []
  }
  return { ...trip, cities }
}

export const tripRepository = {
  async listByUser(userId: string) {
    const trips = await prisma.trip.findMany({
      where: { userId },
      orderBy: { startDate: 'asc' },
      include: {
        _count: { select: { itineraryItems: true, expenses: true } },
      },
    })
    return trips.map((t) => decode(t))
  },

  // trae el viaje solo si es del usuario logueado
  async findOwned(id: string, userId: string) {
    const trip = await prisma.trip.findFirst({
      where: { id, userId },
      include: {
        itineraryItems: { orderBy: [{ date: 'asc' }, { order: 'asc' }] },
        expenses: { orderBy: { date: 'desc' } },
      },
    })
    return decode(trip)
  },

  async create(userId: string, input: CreateTripInput) {
    const { cities, ...rest } = input
    const trip = await prisma.trip.create({
      data: { ...rest, cities: serializeCities(cities), user: { connect: { id: userId } } },
    })
    return decode(trip)
  },

  // si no es del usuario no toca nada y devuelvo null
  async update(id: string, userId: string, input: UpdateTripInput) {
    const { cities, ...rest } = input
    const data: Prisma.TripUpdateInput = { ...rest }
    if (cities !== undefined) data.cities = serializeCities(cities)

    const result = await prisma.trip.updateMany({ where: { id, userId }, data })
    if (result.count === 0) return null
    return decode(await prisma.trip.findUnique({ where: { id } }))
  },

  deleteOwned(id: string, userId: string) {
    return prisma.trip.deleteMany({ where: { id, userId } })
  },

  exists(id: string, userId: string) {
    return prisma.trip.findFirst({ where: { id, userId }, select: { id: true } })
  },
}
