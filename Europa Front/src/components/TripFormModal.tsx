import { useMemo, useState } from 'react'
import { ChevronDown, ChevronUp, Search, X } from 'lucide-react'
import { tripService } from '../services/tripService'
import { getErrorMessage } from '../services/apiAxios'
import { toInputDate } from '../utils/format'
import { CITIES, COUNTRIES, findCity, normalizeText } from '../utils/cities'
import RouteMap from './map/RouteMap'
import type { Trip } from '../types/TripTypes'

const MAX_CITIES = 40
const DEFAULT_ACCENT = '#7c3aed'

interface Props {
  trip?: Trip // si viene un viaje es que estoy editando
  onClose: () => void
  onSaved: (trip: Trip) => void
}

export default function TripFormModal({ trip, onClose, onSaved }: Props) {
  const [title, setTitle] = useState(trip?.title ?? '')
  const [cities, setCities] = useState<string[]>(trip?.cities ?? [])
  const [startDate, setStartDate] = useState(trip ? toInputDate(trip.startDate) : '')
  const [endDate, setEndDate] = useState(trip ? toInputDate(trip.endDate) : '')
  const [budget, setBudget] = useState(trip ? String(trip.budget) : '')
  const [currency, setCurrency] = useState(trip?.currency ?? 'EUR')
  const [companions, setCompanions] = useState(String(trip?.companions ?? 1))
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  const [country, setCountry] = useState('')
  const [search, setSearch] = useState('')

  const addCity = (city: string) => {
    if (city && !cities.includes(city) && cities.length < MAX_CITIES) {
      setCities((list) => [...list, city])
      setSearch('')
    }
  }
  const removeCity = (city: string) => setCities((list) => list.filter((c) => c !== city))
  // el orden de la lista es el orden del recorrido en el mapa
  const moveCity = (index: number, delta: -1 | 1) =>
    setCities((list) => {
      const target = index + delta
      if (target < 0 || target >= list.length) return list
      const copy = [...list]
      ;[copy[index], copy[target]] = [copy[target], copy[index]]
      return copy
    })

  // filtro por pais y por lo que escribe (sin importar tildes), sin las ya elegidas
  const options = useMemo(() => {
    const query = normalizeText(search)
    return CITIES.filter(
      (c) =>
        !cities.includes(c.name) &&
        (!country || c.country === country) &&
        (!query || normalizeText(c.name).includes(query) || normalizeText(c.country).includes(query)),
    )
  }, [cities, country, search])

  const submit = async (event: React.FormEvent) => {
    event.preventDefault()
    setError('')
    setSaving(true)
    try {
      const payload = {
        title: title.trim(),
        cities,
        startDate,
        endDate,
        budget: Number(budget) || 0,
        currency: currency.trim().toUpperCase(),
        companions: Number(companions) || 1,
        accent: trip?.accent ?? DEFAULT_ACCENT,
      }
      const saved = trip
        ? await tripService.update(trip.id, payload)
        : await tripService.create(payload)
      onSaved(saved)
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="modal-backdrop" onMouseDown={onClose}>
      <form className="modal-card modal-wide" onSubmit={submit} onMouseDown={(e) => e.stopPropagation()}>
        <div className="modal-heading">
          <h3>{trip ? 'Editar viaje' : 'Nuevo viaje'}</h3>
          <button type="button" onClick={onClose}><X size={18} /></button>
        </div>

        <label>Título
          <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Europa en pareja" required />
        </label>

        <div className="city-field">
          <span className="field-label">Recorrido del viaje</span>
          <div className="city-filters">
            <select value={country} onChange={(e) => setCountry(e.target.value)} aria-label="Filtrar por país">
              <option value="">Todos los países</option>
              {COUNTRIES.map((c) => (
                <option key={c.name} value={c.name}>{c.name}</option>
              ))}
            </select>
            <div className="city-search">
              <Search size={16} />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                onKeyDown={(e) => {
                  // Enter agrega la primera ciudad de la lista (y no envia el formulario)
                  if (e.key === 'Enter') {
                    e.preventDefault()
                    if (options[0]) addCity(options[0].name)
                  }
                }}
                placeholder={country ? `Buscá una ciudad de ${country}…` : 'Buscá una ciudad…'}
                aria-label="Buscar ciudad"
                maxLength={60}
              />
            </div>
          </div>

          <div className="city-options" role="listbox" aria-label="Ciudades disponibles">
            {options.length === 0 ? (
              <small className="hint">No hay ciudades que coincidan.</small>
            ) : (
              options.map((c) => (
                <button type="button" key={c.name} className="city-option" onClick={() => addCity(c.name)} disabled={cities.length >= MAX_CITIES}>
                  <strong>{c.name}</strong>
                  <span>{c.country}</span>
                </button>
              ))
            )}
          </div>

          {cities.length > 0 ? (
            <>
              <ol className="route-list">
                {cities.map((city, index) => (
                  <li key={city}>
                    <span className="route-number" style={{ background: trip?.accent ?? DEFAULT_ACCENT }}>{index + 1}</span>
                    <span className="route-name">
                      {city}
                      <small>{findCity(city)?.country ?? 'Sin ubicación en el mapa'}</small>
                    </span>
                    <button type="button" onClick={() => moveCity(index, -1)} disabled={index === 0} aria-label={`Subir ${city}`}>
                      <ChevronUp size={15} />
                    </button>
                    <button type="button" onClick={() => moveCity(index, 1)} disabled={index === cities.length - 1} aria-label={`Bajar ${city}`}>
                      <ChevronDown size={15} />
                    </button>
                    <button type="button" onClick={() => removeCity(city)} aria-label={`Quitar ${city}`}>
                      <X size={15} />
                    </button>
                  </li>
                ))}
              </ol>
              <RouteMap className="route-preview" cities={cities} accent={trip?.accent ?? DEFAULT_ACCENT} />
            </>
          ) : (
            <small className="hint">Elegí las ciudades en el orden en que las vas a visitar. El recorrido se dibuja en el mapa.</small>
          )}
        </div>

        <div className="field-row">
          <label>Desde
            <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} required />
          </label>
          <label>Hasta
            <input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} required />
          </label>
        </div>
        <div className="field-row">
          <label>Presupuesto
            <input type="number" min="0" step="1" value={budget} onChange={(e) => setBudget(e.target.value)} placeholder="2000" />
          </label>
          <label>Moneda
            <input value={currency} onChange={(e) => setCurrency(e.target.value)} maxLength={3} placeholder="EUR" />
          </label>
          <label>Viajeros
            <input type="number" min="1" value={companions} onChange={(e) => setCompanions(e.target.value)} />
          </label>
        </div>

        {error && <div className="auth-error">{error}</div>}

        <button className="primary-button" type="submit" disabled={saving}>
          {saving ? 'Guardando…' : trip ? 'Guardar cambios' : 'Crear viaje'}
        </button>
      </form>
    </div>
  )
}
