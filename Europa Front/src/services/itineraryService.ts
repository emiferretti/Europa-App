import { api, unwrap } from './apiAxios'
import type { ResultDTO } from '../types/common'
import type {
  CreateItineraryData,
  ItineraryItem,
  UpdateItineraryData,
} from '../types/ItineraryTypes'

export const itineraryService = {
  async list(tripId: string): Promise<ItineraryItem[]> {
    const res = await api.get<ResultDTO<ItineraryItem[]>>(`/trips/${tripId}/itinerary`)
    return unwrap(res)
  },

  async create(tripId: string, data: CreateItineraryData): Promise<ItineraryItem> {
    const res = await api.post<ResultDTO<ItineraryItem>>(`/trips/${tripId}/itinerary`, data)
    return unwrap(res)
  },

  async update(
    tripId: string,
    id: string,
    data: UpdateItineraryData,
  ): Promise<ItineraryItem> {
    const res = await api.patch<ResultDTO<ItineraryItem>>(
      `/trips/${tripId}/itinerary/${id}`,
      data,
    )
    return unwrap(res)
  },

  async remove(tripId: string, id: string): Promise<void> {
    await api.delete<ResultDTO<{ deleted: boolean }>>(`/trips/${tripId}/itinerary/${id}`)
  },
}
