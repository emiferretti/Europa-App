import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import L from 'leaflet'
import { useTrips } from '../../features/trip/TripContext'
import { itineraryService } from '../../services/itineraryService'
import { getErrorMessage } from '../../services/apiAxios'
import { findCity } from '../../utils/cities'
import RouteMap, { type ExtraStop } from '../../components/map/RouteMap'
import type { ItineraryItem } from '../../types/ItineraryTypes'

export default function MapPage() {
  const { activeTrip } = useTrips()
  const [items, setItems] = useState<ItineraryItem[]>([])
  const [error, setError] = useState('')
  const [liveStatus, setLiveStatus] = useState(() =>
    'geolocation' in navigator ? 'Ubicación en vivo desactivada' : 'Tu navegador no soporta geolocalización',
  )
  const mapRef = useRef<L.Map | null>(null)
  const liveMarkerRef = useRef<L.Marker | null>(null)
  const lastPositionRef = useRef<L.LatLngTuple | null>(null)

  // traigo el itinerario del viaje elegido
  useEffect(() => {
    if (!activeTrip) return
    itineraryService.list(activeTrip.id).then(setItems).catch((e) => setError(getErrorMessage(e)))
  }, [activeTrip])

  // paradas del itinerario que tienen coordenadas: se ven como puntos chicos
  const extraStops = useMemo<ExtraStop[]>(
    () =>
      items
        .filter((i) => i.lat != null && i.lng != null)
        .map((i) => ({ lat: Number(i.lat), lng: Number(i.lng), title: i.title, subtitle: i.city })),
    [items],
  )

  const liveIcon = useMemo(
    () => L.divIcon({ className: 'live-marker', html: '<span></span>', iconSize: [20, 20], iconAnchor: [10, 10] }),
    [],
  )

  const placeLiveMarker = useCallback(() => {
    const map = mapRef.current
    const pos = lastPositionRef.current
    if (!map || !pos) return
    if (!liveMarkerRef.current) {
      liveMarkerRef.current = L.marker(pos, { icon: liveIcon, zIndexOffset: 2000 }).addTo(map).bindPopup('Estás acá')
    } else {
      liveMarkerRef.current.setLatLng(pos)
    }
  }, [liveIcon])

  const handleMapReady = useCallback(
    (map: L.Map | null) => {
      mapRef.current = map
      liveMarkerRef.current = null
      if (map) placeLiveMarker()
    },
    [placeLiveMarker],
  )

  // ubicacion en vivo: uso el gps del navegador y voy moviendo el marcador
  useEffect(() => {
    if (!('geolocation' in navigator)) return
    const watchId = navigator.geolocation.watchPosition(
      (pos) => {
        const { latitude, longitude } = pos.coords
        lastPositionRef.current = [latitude, longitude]
        setLiveStatus(`En vivo: ${latitude.toFixed(3)}, ${longitude.toFixed(3)}`)
        placeLiveMarker()
      },
      (err) => setLiveStatus(`Ubicación no disponible (${err.message})`),
      { enableHighAccuracy: true, maximumAge: 10_000 },
    )
    return () => navigator.geolocation.clearWatch(watchId)
  }, [placeLiveMarker])

  const centerOnMe = () => {
    const map = mapRef.current
    const marker = liveMarkerRef.current
    if (map && marker) map.setView(marker.getLatLng(), 10)
  }

  if (!activeTrip) {
    return (
      <div className="page"><header className="page-header"><div><h1>Mapa</h1></div></header>
        <p className="muted-note">Primero creá o seleccioná un viaje en Inicio.</p>
      </div>
    )
  }

  const route = activeTrip.cities.map((name) => ({ name, city: findCity(name) }))
  const located = route.filter((r) => r.city)
  const notLocated = route.filter((r) => !r.city)

  return (
    <div className="page map-page">
      <header className="page-header">
        <div><span className="eyebrow">{activeTrip.title}</span><h1>Mapa del recorrido</h1></div>
        <button className="live-pill" onClick={centerOnMe}><span /> {liveStatus}</button>
      </header>

      {error && <div className="auth-error">{error}</div>}

      <div className="map-layout">
        <RouteMap
          className="travel-map"
          cities={activeTrip.cities}
          accent={activeTrip.accent}
          extraStops={extraStops}
          onReady={handleMapReady}
        />
        <aside className="map-stops">
          <span className="eyebrow">Recorrido</span>
          <h3>{located.length} {located.length === 1 ? 'ciudad' : 'ciudades'}</h3>
          {route.length === 0 && (
            <p className="muted-note">Este viaje no tiene ciudades. Editalo desde Inicio y agregalas en el orden en que las vas a visitar.</p>
          )}
          <div className="map-stop-list">
            {located.map(({ name, city }, index) => (
              <div className="map-stop" key={name}>
                <span style={{ background: activeTrip.accent, color: '#fff' }}>{index + 1}</span>
                <div>
                  <strong>{name}</strong>
                  <small>{city!.country}</small>
                </div>
              </div>
            ))}
          </div>
          {notLocated.length > 0 && (
            <p className="muted-note">
              Sin ubicación en el mapa: {notLocated.map((r) => r.name).join(', ')}. Editá el viaje y elegilas de la lista.
            </p>
          )}
          {extraStops.length > 0 && (
            <p className="muted-note">Los puntos chicos son paradas del itinerario con coordenadas ({extraStops.length}).</p>
          )}
        </aside>
      </div>
    </div>
  )
}
