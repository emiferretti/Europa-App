import { tripRepository } from '../repositories/trip.repository'
import { NotFound } from '../errors/httpError'
import type { CreateTripInput, UpdateTripInput } from '../dtos/trip.dto'

export const tripService = {
  list(userId: string) {
    return tripRepository.listByUser(userId)
  },

  async get(id: string, userId: string) {
    const trip = await tripRepository.findOwned(id, userId)
    if (!trip) throw NotFound('Viaje no encontrado')
    return trip
  },

  create(userId: string, input: CreateTripInput) {
    return tripRepository.create(userId, input)
  },

  async update(id: string, userId: string, input: UpdateTripInput) {
    const updated = await tripRepository.update(id, userId, input)
    if (!updated) throw NotFound('Viaje no encontrado')
    return updated
  },

  async remove(id: string, userId: string) {
    const result = await tripRepository.deleteOwned(id, userId)
    if (result.count === 0) throw NotFound('Viaje no encontrado')
  },

  // antes de tocar itinerario o gastos me fijo que el viaje sea del usuario
  async assertOwnership(tripId: string, userId: string) {
    const trip = await tripRepository.exists(tripId, userId)
    if (!trip) throw NotFound('Viaje no encontrado')
  },
}
