import { api, unwrap } from './apiAxios'
import type { ResultDTO } from '../types/common'
import type { CreateTripData, Trip, TripDetail, UpdateTripData } from '../types/TripTypes'

export const tripService = {
  async list(): Promise<Trip[]> {
    const res = await api.get<ResultDTO<Trip[]>>('/trips')
    return unwrap(res)
  },

  async get(id: string): Promise<TripDetail> {
    const res = await api.get<ResultDTO<TripDetail>>(`/trips/${id}`)
    return unwrap(res)
  },

  async create(data: CreateTripData): Promise<Trip> {
    const res = await api.post<ResultDTO<Trip>>('/trips', data)
    return unwrap(res)
  },

  async update(id: string, data: UpdateTripData): Promise<Trip> {
    const res = await api.patch<ResultDTO<Trip>>(`/trips/${id}`, data)
    return unwrap(res)
  },

  async remove(id: string): Promise<void> {
    await api.delete<ResultDTO<{ deleted: boolean }>>(`/trips/${id}`)
  },
}
