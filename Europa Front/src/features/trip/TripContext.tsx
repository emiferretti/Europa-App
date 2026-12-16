import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react'
import { tripService } from '../../services/tripService'
import { ACTIVE_TRIP_KEY } from '../../services/constants'
import { useAuth } from '../auth/AuthContext'
import type { Trip } from '../../types/TripTypes'

interface TripContextValue {
  trips: Trip[]
  activeTrip: Trip | null
  loading: boolean
  selectTrip: (id: string) => void
  refresh: () => Promise<void>
}

const TripContext = createContext<TripContextValue | undefined>(undefined)

export function TripProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth()
  const [trips, setTrips] = useState<Trip[]>([])
  const [activeId, setActiveId] = useState<string | null>(
    () => localStorage.getItem(ACTIVE_TRIP_KEY),
  )
  const [loading, setLoading] = useState(true)

  const refresh = useCallback(async () => {
    setLoading(true)
    try {
      const list = await tripService.list()
      setTrips(list)
      setActiveId((current) => {
        // si el viaje que tenia elegido ya no esta, agarro el primero
        if (current && list.some((t) => t.id === current)) return current
        return list[0]?.id ?? null
      })
    } finally {
      setLoading(false)
    }
  }, [])

  // cuando entra o sale un usuario vuelvo a cargar los viajes
  useEffect(() => {
    if (!user) {
      setTrips([])
      setActiveId(null)
      setLoading(false)
      return
    }
    void refresh()
  }, [user, refresh])

  // guardo el viaje elegido en localStorage
  useEffect(() => {
    if (activeId) localStorage.setItem(ACTIVE_TRIP_KEY, activeId)
    else localStorage.removeItem(ACTIVE_TRIP_KEY)
  }, [activeId])

  const selectTrip = (id: string) => setActiveId(id)

  const activeTrip = trips.find((t) => t.id === activeId) ?? null

  return (
    <TripContext.Provider value={{ trips, activeTrip, loading, selectTrip, refresh }}>
      {children}
    </TripContext.Provider>
  )
}

// eslint-disable-next-line react-refresh/only-export-components
export function useTrips() {
  const context = useContext(TripContext)
  if (!context) throw new Error('useTrips debe usarse dentro de TripProvider')
  return context
}
