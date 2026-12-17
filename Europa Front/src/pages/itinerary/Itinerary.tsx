import { useEffect, useState } from 'react'
import {
  BedDouble, BusFront, ChevronDown, ChevronUp, CircleCheck, Circle, MapPin, Pencil, Plane, Plus, Ship, Trash2, TrainFront, X,
} from 'lucide-react'
import { useTrips } from '../../features/trip/TripContext'
import { itineraryService } from '../../services/itineraryService'
import { getErrorMessage } from '../../services/apiAxios'
import { dayNumber, monthShort, toInputDate } from '../../utils/format'
import { CITIES, findCity } from '../../utils/cities'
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

const sameDay = (a: ItineraryItem, b: ItineraryItem) => toInputDate(a.date) === toInputDate(b.date)

// mismo orden que devuelve el back: por fecha y despues por "order"
const sortItems = (list: ItineraryItem[]) =>
  [...list].sort((a, b) => a.date.localeCompare(b.date) || a.order - b.order)

export default function Itinerary() {
  const { activeTrip } = useTrips()
  const [items, setItems] = useState<ItineraryItem[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  // null = cerrado, 'new' = agregando, un item = editando ese item
  const [editing, setEditing] = useState<ItineraryItem | 'new' | null>(null)
  const [busyId, setBusyId] = useState<string | null>(null)

  useEffect(() => {
    if (!activeTrip) return
    let cancelled = false
    itineraryService
      .list(activeTrip.id)
      .then((list) => { if (!cancelled) setItems(list) })
      .catch((e) => { if (!cancelled) setError(getErrorMessage(e)) })
      .finally(() => { if (!cancelled) setLoading(false) })
    return () => { cancelled = true }
  }, [activeTrip])

  const replaceItem = (updated: ItineraryItem) =>
    setItems((list) => sortItems(list.map((i) => (i.id === updated.id ? updated : i))))

  const remove = async (item: ItineraryItem) => {
    if (!activeTrip) return
    if (!window.confirm(`¿Eliminar "${item.title}" del itinerario?`)) return
    setError('')
    try {
      await itineraryService.remove(activeTrip.id, item.id)
      setItems((list) => list.filter((i) => i.id !== item.id))
    } catch (e) {
      setError(getErrorMessage(e))
    }
  }

  const toggleStatus = async (item: ItineraryItem) => {
    if (!activeTrip) return
    setError('')
    setBusyId(item.id)
    try {
      const status = item.status === 'CONFIRMED' ? 'PENDING' : 'CONFIRMED'
      replaceItem(await itineraryService.update(activeTrip.id, item.id, { status }))
    } catch (e) {
      setError(getErrorMessage(e))
    } finally {
      setBusyId(null)
    }
  }

  // mueve un destino arriba/abajo dentro del mismo dia (el back ordena por fecha y despues por order)
  const move = async (index: number, delta: -1 | 1) => {
    if (!activeTrip) return
    const current = items[index]
    const neighbor = items[index + delta]
    if (!neighbor || !sameDay(current, neighbor)) return

    const day = items.filter((i) => sameDay(i, current))
    const from = day.findIndex((i) => i.id === current.id)
    const reordered = [...day]
    ;[reordered[from], reordered[from + delta]] = [reordered[from + delta], reordered[from]]
    const changes = reordered
      .map((item, order) => ({ item, order }))
      .filter(({ item, order }) => item.order !== order)

    setError('')
    setBusyId(current.id)
    try {
      const updated = await Promise.all(
        changes.map(({ item, order }) => itineraryService.update(activeTrip.id, item.id, { order })),
      )
      setItems((list) => sortItems(list.map((i) => updated.find((u) => u.id === i.id) ?? i)))
    } catch (e) {
      setError(getErrorMessage(e))
    } finally {
      setBusyId(null)
    }
  }

  if (!activeTrip) return <EmptyTrip />

  return (
    <div className="page">
      <header className="page-header">
        <div><span className="eyebrow">{activeTrip.title}</span><h1>Itinerario</h1></div>
        <button className="primary-button compact" onClick={() => setEditing('new')}>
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
            {items.map((item, index) => {
              const Icon = ICONS[item.type]
              const confirmed = item.status === 'CONFIRMED'
              const canUp = index > 0 && sameDay(item, items[index - 1])
              const canDown = index < items.length - 1 && sameDay(item, items[index + 1])
              const busy = busyId === item.id
              return (
                <article className="sortable-item itinerary-item" key={item.id}>
                  <div className="reorder-buttons">
                    <button onClick={() => move(index, -1)} disabled={!canUp || busy} aria-label="Subir" title="Subir (mismo día)">
                      <ChevronUp size={15} />
                    </button>
                    <button onClick={() => move(index, 1)} disabled={!canDown || busy} aria-label="Bajar" title="Bajar (mismo día)">
                      <ChevronDown size={15} />
                    </button>
                  </div>
                  <div className="item-icon"><Icon size={20} /></div>
                  <div className="item-copy">
                    <strong>{dayNumber(item.date)} {monthShort(item.date)} · {item.title}</strong>
                    <span>{item.city}{item.detail ? ` — ${item.detail}` : ''}</span>
                    {confirmed
                      ? <small className="confirmed-label">Confirmado</small>
                      : <small className="pending-label">Por confirmar</small>}
                  </div>
                  <div className="item-actions">
                    <button
                      className={`status-button${confirmed ? ' confirmed' : ''}`}
                      onClick={() => toggleStatus(item)}
                      disabled={busy}
                      aria-label={confirmed ? 'Marcar como por confirmar' : 'Marcar como confirmado'}
                      title={confirmed ? 'Marcar como por confirmar' : 'Marcar como confirmado'}
                    >
                      {confirmed ? <CircleCheck size={17} /> : <Circle size={17} />}
                    </button>
                    <button className="edit-button" onClick={() => setEditing(item)} aria-label="Editar" title="Editar">
                      <Pencil size={16} />
                    </button>
                    <button className="remove-button" onClick={() => remove(item)} aria-label="Eliminar" title="Eliminar">
                      <Trash2 size={16} />
                    </button>
                  </div>
                </article>
              )
            })}
          </div>
        )}
      </section>

      {editing && (
        <ItineraryFormModal
          tripId={activeTrip.id}
          item={editing === 'new' ? undefined : editing}
          nextOrder={items.length}
          onClose={() => setEditing(null)}
          onSaved={(saved) => {
            setItems((list) =>
              sortItems(list.some((i) => i.id === saved.id) ? list.map((i) => (i.id === saved.id ? saved : i)) : [...list, saved]),
            )
            setEditing(null)
          }}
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
  item?: ItineraryItem // si viene, estoy editando
  nextOrder: number
  onClose: () => void
  onSaved: (item: ItineraryItem) => void
}

function ItineraryFormModal({ tripId, item, nextOrder, onClose, onSaved }: FormProps) {
  const [date, setDate] = useState(item ? toInputDate(item.date) : '')
  const [title, setTitle] = useState(item?.title ?? '')
  const [city, setCity] = useState(item?.city ?? '')
  const [detail, setDetail] = useState(item?.detail ?? '')
  const [type, setType] = useState<ItineraryType>(item?.type ?? 'PLACE')
  const [confirmed, setConfirmed] = useState(item?.status === 'CONFIRMED')
  const [lat, setLat] = useState(item?.lat != null ? String(item.lat) : '')
  const [lng, setLng] = useState(item?.lng != null ? String(item.lng) : '')
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  // si elige una ciudad de la lista y no cargo coordenadas, las completo solas
  const changeCity = (value: string) => {
    setCity(value)
    const known = findCity(value.trim())
    if (known && !lat && !lng) {
      setLat(String(known.lat))
      setLng(String(known.lng))
    }
  }

  const submit = async (event: React.FormEvent) => {
    event.preventDefault()
    setError('')
    if ((lat === '') !== (lng === '')) {
      setError('Completá latitud y longitud, o dejá las dos vacías.')
      return
    }
    setSaving(true)
    try {
      const base = {
        date,
        title: title.trim(),
        city: city.trim(),
        detail: detail.trim(),
        type,
        status: confirmed ? ('CONFIRMED' as const) : ('PENDING' as const),
      }
      const saved = item
        ? await itineraryService.update(tripId, item.id, {
            ...base,
            // al editar, si borro las coordenadas las mando en null para quitarlas
            lat: lat ? Number(lat) : null,
            lng: lng ? Number(lng) : null,
          })
        : await itineraryService.create(tripId, {
            ...base,
            order: nextOrder,
            ...(lat ? { lat: Number(lat) } : {}),
            ...(lng ? { lng: Number(lng) } : {}),
          })
      onSaved(saved)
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
          <h3>{item ? 'Editar destino' : 'Añadir destino'}</h3>
          <button type="button" onClick={onClose} aria-label="Cerrar"><X size={18} /></button>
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
        <label>Título<input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Llegada a Roma" maxLength={120} required /></label>
        <label>Ciudad
          <input
            value={city}
            onChange={(e) => changeCity(e.target.value)}
            placeholder="Roma"
            list="itinerary-cities"
            maxLength={120}
            required
          />
          <datalist id="itinerary-cities">
            {CITIES.map((c) => <option key={c.name} value={c.name}>{c.country}</option>)}
          </datalist>
        </label>
        <label>Detalle<input value={detail} onChange={(e) => setDetail(e.target.value)} placeholder="Opcional" maxLength={500} /></label>
        <div className="field-row">
          <label>Latitud<input type="number" step="any" min={-90} max={90} value={lat} onChange={(e) => setLat(e.target.value)} placeholder="41.9028" /></label>
          <label>Longitud<input type="number" step="any" min={-180} max={180} value={lng} onChange={(e) => setLng(e.target.value)} placeholder="12.4964" /></label>
        </div>
        <small className="hint">Si elegís una ciudad de la lista, las coordenadas se completan solas. Sirven para ubicar el destino en el mapa.</small>

        <label className="checkbox-row">
          <input type="checkbox" checked={confirmed} onChange={(e) => setConfirmed(e.target.checked)} />
          Confirmado (ya reservado o pagado)
        </label>

        {error && <div className="auth-error">{error}</div>}
        <button className="primary-button" type="submit" disabled={saving}>
          {saving ? 'Guardando…' : item ? 'Guardar cambios' : 'Agregar'}
        </button>
      </form>
    </div>
  )
}
