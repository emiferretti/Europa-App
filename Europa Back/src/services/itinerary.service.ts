import { itineraryRepository } from '../repositories/itinerary.repository'
import { tripService } from './trip.service'
import { NotFound } from '../errors/httpError'
import type {
  CreateItineraryItemInput,
  UpdateItineraryItemInput,
} from '../dtos/itinerary.dto'

export const itineraryService = {
  async list(tripId: string, userId: string) {
    await tripService.assertOwnership(tripId, userId)
    return itineraryRepository.listByTrip(tripId)
  },

  async create(tripId: string, userId: string, input: CreateItineraryItemInput) {
    await tripService.assertOwnership(tripId, userId)
    return itineraryRepository.create(tripId, input)
  },

  async update(
    id: string,
    tripId: string,
    userId: string,
    input: UpdateItineraryItemInput,
  ) {
    await tripService.assertOwnership(tripId, userId)
    const updated = await itineraryRepository.update(id, tripId, input)
    if (!updated) throw NotFound('Item de itinerario no encontrado')
    return updated
  },

  async remove(id: string, tripId: string, userId: string) {
    await tripService.assertOwnership(tripId, userId)
    const result = await itineraryRepository.deleteOwned(id, tripId)
    if (result.count === 0) throw NotFound('Item de itinerario no encontrado')
  },
}
