import { useEffect, useState } from 'react'
import { BedDouble, BusFront, MapPin, Plane, Plus, Ship, Trash2, TrainFront, X } from 'lucide-react'
import { useTrips } from '../../features/trip/TripContext'
import { itineraryService } from '../../services/itineraryService'
import { getErrorMessage } from '../../services/apiAxios'
import { dayNumber, monthShort } from '../../utils/format'
import type { ItineraryItem, ItineraryType } from '../../types/ItineraryTypes'

const ICONS: Record<ItineraryType, typeof Plane> = {
  PLANE: Plane,
  TRAIN: TrainFront,
  SHIP: Ship,
  BUS: BusFront,
  HOTEL: BedDouble,
  PLACE: MapPin,
}

const TYPE_LABELS: Record<ItineraryType, string> = {
  PLANE: 'Vuelo',
  TRAIN: 'Tren',
  SHIP: 'Barco',
  BUS: 'Bus',
  HOTEL: 'Alojamiento',
  PLACE: 'Lugar',
}

export default function Itinerary() {
  const { activeTrip } = useTrips()
  const [items, setItems] = useState<ItineraryItem[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [showForm, setShowForm] = useState(false)

  const load = () => {
    if (!activeTrip) return
    setLoading(true)
    itineraryService
      .list(activeTrip.id)
      .then(setItems)
      .catch((e) => setError(getErrorMessage(e)))
      .finally(() => setLoading(false))
  }

  useEffect(load, [activeTrip])

  const remove = async (id: string) => {
    if (!activeTrip) return
    try {
      await itineraryService.remove(activeTrip.id, id)
      setItems((list) => list.filter((i) => i.id !== id))
    } catch (e) {
      setError(getErrorMessage(e))
    }
  }

  if (!activeTrip) return <EmptyTrip />

  return (
    <div className="page">
      <header className="page-header">
        <div><span className="eyebrow">{activeTrip.title}</span><h1>Itinerario</h1></div>
        <button className="primary-button compact" onClick={() => setShowForm(true)}>
          <Plus size={17} /> Añadir destino
        </button>
      </header>

      {error && <div className="auth-error">{error}</div>}

      <section className="panel itinerary-panel">
        <div className="panel-heading"><div><span className="eyebrow">Día por día</span><h3>Recorrido</h3></div></div>
        {loading ? (
          <p className="muted-note">Cargando…</p>
        ) : items.length === 0 ? (
          <p className="muted-note">Todavía no hay destinos. Añadí el primero.</p>
        ) : (
          <div className="sortable-list">
            {items.map((item) => {
              const Icon = ICONS[item.type]
              return (
                <article className="sortable-item" key={item.id}>
                  <div />
                  <div className="item-icon"><Icon size={20} /></div>
                  <div className="item-copy">
                    <strong>{dayNumber(item.date)} {monthShort(item.date)} · {item.title}</strong>
                    <span>{item.city}{item.detail ? ` — ${item.detail}` : ''}</span>
                    {item.status === 'PENDING' && <small className="pending-label">Por confirmar</small>}
                  </div>
                  <div className="item-actions">
                    <button className="remove-button" onClick={() => remove(item.id)} aria-label="Eliminar">
                      <Trash2 size={16} />
                    </button>
                  </div>
                </article>
              )
            })}
          </div>
        )}
      </section>

      {showForm && (
        <ItineraryFormModal
          tripId={activeTrip.id}
          nextOrder={items.length}
          onClose={() => setShowForm(false)}
          onSaved={(item) => { setItems((l) => [...l, item]); setShowForm(false) }}
        />
      )}
    </div>
  )
}

function EmptyTrip() {
  return (
    <div className="page">
      <header className="page-header"><div><h1>Itinerario</h1></div></header>
      <p className="muted-note">Primero creá o seleccioná un viaje en Inicio.</p>
    </div>
  )
}

interface FormProps {
  tripId: string
  nextOrder: number
  onClose: () => void
  onSaved: (item: ItineraryItem) => void
}

function ItineraryFormModal({ tripId, nextOrder, onClose, onSaved }: FormProps) {
  const [date, setDate] = useState('')
  const [title, setTitle] = useState('')
  const [city, setCity] = useState('')
  const [detail, setDetail] = useState('')
  const [type, setType] = useState<ItineraryType>('PLACE')
  const [lat, setLat] = useState('')
  const [lng, setLng] = useState('')
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  const submit = async (event: React.FormEvent) => {
    event.preventDefault()
    setError('')
    setSaving(true)
    try {
      const item = await itineraryService.create(tripId, {
        date,
        title: title.trim(),
        city: city.trim(),
        detail: detail.trim(),
        type,
        order: nextOrder,
        ...(lat ? { lat: Number(lat) } : {}),
        ...(lng ? { lng: Number(lng) } : {}),
      })
      onSaved(item)
    } catch (e) {
      setError(getErrorMessage(e))
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="modal-backdrop" onMouseDown={onClose}>
      <form className="modal-card" onSubmit={submit} onMouseDown={(e) => e.stopPropagation()}>
        <div className="modal-heading">
          <h3>Añadir destino</h3>
          <button type="button" onClick={onClose}><X size={18} /></button>
        </div>
        <div className="field-row">
          <label>Fecha<input type="date" value={date} onChange={(e) => setDate(e.target.value)} required /></label>
          <label>Tipo
            <select value={type} onChange={(e) => setType(e.target.value as ItineraryType)}>
              {Object.entries(TYPE_LABELS).map(([val, label]) => (
                <option key={val} value={val}>{label}</option>
              ))}
            </select>
          </label>
        </div>
        <label>Título<input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Llegada a Roma" required /></label>
        <label>Ciudad<input value={city} onChange={(e) => setCity(e.target.value)} placeholder="Roma" required /></label>
        <label>Detalle<input value={detail} onChange={(e) => setDetail(e.target.value)} placeholder="Opcional" /></label>
        <div className="field-row">
          <label>Latitud<input type="number" step="any" value={lat} onChange={(e) => setLat(e.target.value)} placeholder="41.9028" /></label>
          <label>Longitud<input type="number" step="any" value={lng} onChange={(e) => setLng(e.target.value)} placeholder="12.4964" /></label>
        </div>
        <small className="hint">Las coordenadas son opcionales y sirven para ubicar el destino en el mapa.</small>

        {error && <div className="auth-error">{error}</div>}
        <button className="primary-button" type="submit" disabled={saving}>
          {saving ? 'Guardando…' : 'Agregar'}
        </button>
      </form>
    </div>
  )
}
