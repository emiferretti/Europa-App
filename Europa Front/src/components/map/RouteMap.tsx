import { useEffect, useRef } from 'react'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import type { FeatureCollection, Geometry } from 'geojson'
import { CITIES, MAP_COUNTRY_LABELS, findCity, type City } from '../../utils/cities'

type BorderProps = { name: string | null }

// los limites pesan ~200 KB: los cargo una sola vez y solo cuando se abre un mapa
let bordersPromise: Promise<FeatureCollection<Geometry, BorderProps>> | null = null
function loadBorders() {
  bordersPromise ??= import('../../data/europe-borders.json').then(
    (m) => m.default as unknown as FeatureCollection<Geometry, BorderProps>,
  )
  return bordersPromise
}

export interface ExtraStop {
  lat: number
  lng: number
  title: string
  subtitle?: string
}

interface Props {
  // ciudades del viaje en el orden del recorrido
  cities: string[]
  accent?: string
  extraStops?: ExtraStop[]
  className?: string
  // para que la pagina pueda usar el mapa (ej. ubicacion en vivo)
  onReady?: (map: L.Map | null) => void
}

const NO_EXTRA_STOPS: ExtraStop[] = []
const DEFAULT_CENTER: L.LatLngExpression = [50, 12]
const DEFAULT_ZOOM = 4
// desde este zoom muestro todas las ciudades de la lista (con su nombre)
const ALL_CITIES_ZOOM = 6

// mapa base SIN textos (Esri Ocean: relieve, rios y mar, gratis y sin clave).
// los limites y los nombres de paises y ciudades los dibujo yo, en español
const BASE_TILES = 'https://server.arcgisonline.com/ArcGIS/rest/services/Ocean/World_Ocean_Base/MapServer/tile/{z}/{y}/{x}'
const ATTRIBUTION = 'Mapa &copy; Esri, GEBCO, NOAA, National Geographic &middot; Límites: Natural Earth'

const BORDER_STYLE: L.PathOptions = { color: '#8a90a0', weight: 1, opacity: 0.8, fillColor: '#ffffff', fillOpacity: 0.12 }

interface Visited {
  countries: Set<string>
  accent: string
}

// estilo de cada pais: con el color del viaje si esta en el recorrido
function styleFor(feature: GeoJSON.Feature<Geometry, BorderProps> | undefined, visited: Visited): L.PathOptions {
  const name = feature?.properties?.name
  if (name && visited.countries.has(name)) {
    return { ...BORDER_STYLE, color: visited.accent, weight: 1.5, fillColor: visited.accent, fillOpacity: 0.22 }
  }
  return BORDER_STYLE
}

// arma un elemento con texto (nunca HTML), asi un titulo como
// "<img onerror=...>" se muestra tal cual y no se ejecuta
function textPopup(title: string, subtitle?: string): HTMLElement {
  const box = document.createElement('div')
  const strong = document.createElement('strong')
  strong.textContent = title
  box.appendChild(strong)
  if (subtitle) {
    box.appendChild(document.createElement('br'))
    box.appendChild(document.createTextNode(subtitle))
  }
  return box
}

function labelIcon(text: string, className: string): L.DivIcon {
  const span = document.createElement('span')
  span.textContent = text
  return L.divIcon({ className, html: span, iconSize: undefined })
}

export default function RouteMap({ cities, accent = '#F47C48', extraStops = NO_EXTRA_STOPS, className, onReady }: Props) {
  const containerRef = useRef<HTMLDivElement | null>(null)
  const mapRef = useRef<L.Map | null>(null)
  const routeLayerRef = useRef<L.LayerGroup | null>(null)
  const bordersRef = useRef<L.GeoJSON | null>(null)
  const cityLabelsRef = useRef<Map<string, L.Marker>>(new Map())
  // paises del recorrido (para pintarlos) y color, guardados para cuando terminen de cargar los limites
  const visitedRef = useRef<Visited>({ countries: new Set(), accent })
  const onReadyRef = useRef(onReady)
  useEffect(() => {
    onReadyRef.current = onReady
  }, [onReady])

  // creo el mapa una sola vez
  useEffect(() => {
    if (!containerRef.current) return

    const map = L.map(containerRef.current, { zoomControl: true, worldCopyJump: true, minZoom: 3 })
      .setView(DEFAULT_CENTER, DEFAULT_ZOOM)
    L.tileLayer(BASE_TILES, { attribution: ATTRIBUTION, maxNativeZoom: 10, maxZoom: 13 }).addTo(map)
    map.setMaxZoom(13)

    // limites de los paises (se pintan los del recorrido)
    let cancelled = false
    loadBorders().then((data) => {
      if (cancelled) return
      bordersRef.current = L.geoJSON(data, { style: (f) => styleFor(f, visitedRef.current), interactive: false }).addTo(map)
      bordersRef.current.bringToBack()
    })

    // nombres de paises en español (se ven con el mapa alejado)
    const countryLayer = L.layerGroup(
      MAP_COUNTRY_LABELS.map((c) =>
        L.marker([c.lat, c.lng], { icon: labelIcon(c.name, 'map-country-label'), interactive: false, keyboard: false }),
      ),
    )

    // todas las ciudades de la lista, con su nombre en español (con el mapa cerca)
    const cityLabels = cityLabelsRef.current
    const cityLayer = L.layerGroup(
      CITIES.map((c) => {
        const marker = L.marker([c.lat, c.lng], { icon: labelIcon(c.name, 'map-city-label'), interactive: false, keyboard: false })
        cityLabels.set(c.name, marker)
        return marker
      }),
    )

    const updateLabels = () => {
      const zoom = map.getZoom()
      if (zoom <= 7) countryLayer.addTo(map)
      else countryLayer.remove()
      if (zoom >= ALL_CITIES_ZOOM) cityLayer.addTo(map)
      else cityLayer.remove()
    }
    map.on('zoomend', updateLabels)
    updateLabels()

    routeLayerRef.current = L.layerGroup().addTo(map)
    mapRef.current = map
    onReadyRef.current?.(map)

    // si el mapa aparece dentro de un modal, recalculo el tamaño cuando ya se ve
    const resizeTimer = window.setTimeout(() => map.invalidateSize(), 150)

    return () => {
      cancelled = true
      cityLabels.clear()
      bordersRef.current = null
      window.clearTimeout(resizeTimer)
      onReadyRef.current?.(null)
      map.remove()
      mapRef.current = null
      routeLayerRef.current = null
    }
  }, [])

  // dibujo el recorrido cada vez que cambian las ciudades
  useEffect(() => {
    const map = mapRef.current
    const layer = routeLayerRef.current
    if (!map || !layer) return
    layer.clearLayers()

    const route = cities.map(findCity).filter((c): c is City => !!c)
    const points: L.LatLngTuple[] = route.map((c) => [c.lat, c.lng])

    // pinto los paises del recorrido
    visitedRef.current = { countries: new Set(route.map((c) => c.country)), accent }
    bordersRef.current?.setStyle((f) => styleFor(f, visitedRef.current))

    // escondo el nombre chico de las ciudades que ya tienen su marcador numerado
    const inRoute = new Set(route.map((c) => c.name))
    cityLabelsRef.current.forEach((marker, name) => marker.setOpacity(inRoute.has(name) ? 0 : 1))

    if (points.length > 1) {
      // linea blanca abajo + linea de color arriba, para que se vea sobre cualquier fondo
      L.polyline(points, { color: '#ffffff', weight: 8, opacity: 0.9 }).addTo(layer)
      L.polyline(points, { color: accent, weight: 4, opacity: 0.95, dashArray: '10 8' }).addTo(layer)
    }

    route.forEach((city, index) => {
      const badge = document.createElement('span')
      badge.style.background = accent
      badge.textContent = String(index + 1)
      const icon = L.divIcon({ className: 'route-marker', html: badge, iconSize: [32, 32], iconAnchor: [16, 16] })

      L.marker([city.lat, city.lng], { icon, zIndexOffset: 1000 })
        .bindTooltip(city.name, { permanent: true, direction: 'right', offset: [14, 0], className: 'route-tooltip' })
        .bindPopup(textPopup(`${index + 1}. ${city.name}`, city.country))
        .addTo(layer)
    })

    extraStops.forEach((stop) => {
      L.circleMarker([stop.lat, stop.lng], { radius: 6, color: '#ffffff', weight: 2, fillColor: accent, fillOpacity: 1 })
        .bindPopup(textPopup(stop.title, stop.subtitle))
        .addTo(layer)
    })

    const all: L.LatLngTuple[] = [...points, ...extraStops.map((s) => [s.lat, s.lng] as L.LatLngTuple)]
    if (all.length === 1) map.setView(all[0], 7)
    else if (all.length > 1) map.fitBounds(L.latLngBounds(all), { padding: [50, 50], maxZoom: 8 })
    else map.setView(DEFAULT_CENTER, DEFAULT_ZOOM)
  }, [cities, accent, extraStops])

  return <div ref={containerRef} className={className} />
}
