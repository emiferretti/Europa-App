import { useEffect, useRef, useState } from 'react'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { useTrips } from '../../features/trip/TripContext'
import { itineraryService } from '../../services/itineraryService'
import { getErrorMessage } from '../../services/apiAxios'
import type { ItineraryItem } from '../../types/ItineraryTypes'

export default function MapPage() {
  const { activeTrip } = useTrips()
  const [items, setItems] = useState<ItineraryItem[]>([])
  const [error, setError] = useState('')
  const [liveStatus, setLiveStatus] = useState('Ubicación en vivo desactivada')
  const mapRef = useRef<L.Map | null>(null)
  const liveMarkerRef = useRef<L.Marker | null>(null)

  // traigo el itinerario del viaje elegido
  useEffect(() => {
    if (!activeTrip) return
    itineraryService.list(activeTrip.id).then(setItems).catch((e) => setError(getErrorMessage(e)))
  }, [activeTrip])

  // armo el mapa y uno con una linea los puntos que tienen lat/lng
  useEffect(() => {
    const el = document.getElementById('travel-map')
    if (!el) return

    const withCoords = items.filter((i) => i.lat != null && i.lng != null) as (ItineraryItem & { lat: number; lng: number })[]

    const map = L.map(el, { zoomControl: true }).setView([45, 12], 4)
    mapRef.current = map
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap',
    }).addTo(map)

    if (withCoords.length > 0) {
      const coords: [number, number][] = withCoords.map((i) => [i.lat, i.lng])
      withCoords.forEach((item, index) => {
        const icon = L.divIcon({
          className: 'trip-marker',
          html: `<span style="background:${activeTrip?.accent ?? '#F47C48'}">${index + 1}</span>`,
          iconSize: [34, 34],
          iconAnchor: [17, 34],
        })
        L.marker([item.lat, item.lng], { icon })
          .addTo(map)
          .bindPopup(`<strong>${item.city}</strong><br>${item.title}`)
      })
      if (coords.length > 1) {
        L.polyline(coords, { color: activeTrip?.accent ?? '#F47C48', weight: 4, opacity: 0.85, dashArray: '10 7' }).addTo(map)
      }
      map.fitBounds(L.latLngBounds(coords), { padding: [40, 40] })
    }

    return () => { map.remove(); mapRef.current = null }
  }, [items, activeTrip])

  // ubicacion en vivo: uso el gps del navegador y voy moviendo el marcador
  useEffect(() => {
    if (!('geolocation' in navigator)) {
      setLiveStatus('Tu navegador no soporta geolocalización')
      return
    }

    const liveIcon = L.divIcon({
      className: 'live-marker',
      html: '<span></span>',
      iconSize: [20, 20],
      iconAnchor: [10, 10],
    })

    const watchId = navigator.geolocation.watchPosition(
      (pos) => {
        const { latitude, longitude } = pos.coords
        setLiveStatus(`En vivo: ${latitude.toFixed(3)}, ${longitude.toFixed(3)}`)
        const map = mapRef.current
        if (!map) return
        if (!liveMarkerRef.current) {
          liveMarkerRef.current = L.marker([latitude, longitude], { icon: liveIcon })
            .addTo(map)
            .bindPopup('Estás acá')
        } else {
          liveMarkerRef.current.setLatLng([latitude, longitude])
        }
      },
      (err) => setLiveStatus(`Ubicación no disponible (${err.message})`),
      { enableHighAccuracy: true, maximumAge: 10_000 },
    )

    return () => navigator.geolocation.clearWatch(watchId)
  }, [])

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

  const stops = items.filter((i) => i.lat != null && i.lng != null)

  return (
    <div className="page map-page">
      <header className="page-header">
        <div><span className="eyebrow">{activeTrip.title}</span><h1>Mapa en tiempo real</h1></div>
        <button className="live-pill" onClick={centerOnMe}><span /> {liveStatus}</button>
      </header>

      {error && <div className="auth-error">{error}</div>}

      <div className="map-layout">
        <div id="travel-map" />
        <aside className="map-stops">
          <span className="eyebrow">Ruta</span>
          <h3>{stops.length} paradas</h3>
          {stops.length === 0 && <p className="muted-note">Agregá coordenadas a tus destinos en el Itinerario para verlos acá.</p>}
          <div className="map-stop-list">
            {stops.map((stop, index) => (
              <div className="map-stop" key={stop.id}>
                <span>{index + 1}</span>
                <strong>{stop.city}</strong>
              </div>
            ))}
          </div>
        </aside>
      </div>
    </div>
  )
}