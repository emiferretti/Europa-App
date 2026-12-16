import { useState } from 'react'
import { Plus, X } from 'lucide-react'
import { tripService } from '../services/tripService'
import { getErrorMessage } from '../services/apiAxios'
import { toInputDate } from '../utils/format'
import { EUROPEAN_CITIES } from '../utils/cities'
import type { Trip } from '../types/TripTypes'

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

  const addCity = (city: string) => {
    if (city && !cities.includes(city)) setCities((list) => [...list, city])
  }
  const removeCity = (city: string) => setCities((list) => list.filter((c) => c !== city))

  // saco del selector las ciudades que ya agregue
  const availableCities = EUROPEAN_CITIES.filter((c) => !cities.includes(c))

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
        accent: trip?.accent ?? '#7c3aed',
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
          <span className="field-label">Ciudades del viaje</span>
          <div className="city-picker">
            <select
              value=""
              onChange={(e) => { addCity(e.target.value); e.target.value = '' }}
            >
              <option value="" disabled>Elegí una ciudad para agregar…</option>
              {availableCities.map((city) => (
                <option key={city} value={city}>{city}</option>
              ))}
            </select>
            <Plus size={18} className="city-picker-icon" />
          </div>

          {cities.length > 0 ? (
            <div className="chip-list">
              {cities.map((city) => (
                <span className="chip" key={city}>
                  {city}
                  <button type="button" onClick={() => removeCity(city)} aria-label={`Quitar ${city}`}>
                    <X size={13} />
                  </button>
                </span>
              ))}
            </div>
          ) : (
            <small className="hint">Elegí una o varias ciudades de la lista. Se van agregando acá abajo.</small>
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
