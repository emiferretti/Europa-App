import type { ItineraryItem } from './ItineraryTypes'
import type { Expense } from './ExpenseTypes'

export interface Trip {
  id: string
  userId: string
  title: string
  cities: string[]
  startDate: string
  endDate: string
  budget: number | string
  currency: string
  companions: number
  accent: string
  createdAt: string
  updatedAt: string
  _count?: { itineraryItems: number; expenses: number }
}

// cuando pido un viaje por id viene con itinerario y gastos
export interface TripDetail extends Trip {
  itineraryItems: ItineraryItem[]
  expenses: Expense[]
}

export interface CreateTripData {
  title: string
  cities: string[]
  startDate: string
  endDate: string
  budget: number
  currency: string
  companions: number
  accent: string
}

export type UpdateTripData = Partial<CreateTripData>
