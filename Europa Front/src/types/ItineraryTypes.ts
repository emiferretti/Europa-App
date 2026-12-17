export type ItineraryType = 'PLANE' | 'TRAIN' | 'SHIP' | 'BUS' | 'HOTEL' | 'PLACE'
export type ItineraryStatus = 'PENDING' | 'CONFIRMED'

export interface ItineraryItem {
  id: string
  tripId: string
  date: string
  title: string
  detail: string
  city: string
  type: ItineraryType
  status: ItineraryStatus
  order: number
  lat: number | null
  lng: number | null
  createdAt: string
  updatedAt: string
}

export interface CreateItineraryData {
  date: string
  title: string
  detail?: string
  city: string
  type?: ItineraryType
  status?: ItineraryStatus
  order?: number
  lat?: number
  lng?: number
}

// al editar, lat/lng en null quitan las coordenadas
export type UpdateItineraryData = Partial<Omit<CreateItineraryData, 'lat' | 'lng'>> & {
  lat?: number | null
  lng?: number | null
}
