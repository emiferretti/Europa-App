import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowRight, Calendar, ChevronRight, CircleDollarSign, MapPin, Pencil, Plane, Plus, Users } from 'lucide-react'
import { useTrips } from '../../features/trip/TripContext'
import { tripService } from '../../services/tripService'
import { getErrorMessage } from '../../services/apiAxios'
import TripFormModal from '../../components/TripFormModal'
import { daysUntil, formatMoney, formatRange, dayNumber, monthShort } from '../../utils/format'
import type { TripDetail } from '../../types/TripTypes'

export default function Dashboard() {
  const navigate = useNavigate()
  const { trips, activeTrip, selectTrip, refresh } = useTrips()
  const [fetched, setFetched] = useState<TripDetail | null>(null)
  const [showForm, setShowForm] = useState(false)
  const [editingTrip, setEditingTrip] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!activeTrip) return
    tripService.get(activeTrip.id).then(setFetched).catch((e) => setError(getErrorMessage(e)))
  }, [activeTrip])

  // solo uso el detalle si es del viaje elegido (al cambiar de viaje no muestro el anterior)
  const detail = fetched && activeTrip && fetched.id === activeTrip.id ? fetched : null

  // si todavia no tiene viajes muestro el boton para crear uno
  if (trips.length === 0) {
    return (
      <div className="page">
        <header className="page-header">
          <div><span className="eyebrow">Bienvenido</span><h1>Tu primer viaje</h1></div>
        </header>
        <section className="empty-state">
          <Plane size={40} />
          <h2>Todavía no tenés viajes</h2>
          <p>Creá tu viaje para empezar a cargar itinerario, gastos y verlo en el mapa.</p>
          <button className="primary-button" onClick={() => setShowForm(true)}>
            <Plus size={17} /> Crear mi primer viaje
          </button>
        </section>
        {showForm && (
          <TripFormModal
            onClose={() => setShowForm(false)}
            onSaved={async (t) => { setShowForm(false); await refresh(); selectTrip(t.id) }}
          />
        )}
      </div>
    )
  }

  const spent = detail?.expenses.reduce((acc, e) => acc + Number(e.amount), 0) ?? 0
  const budget = Number(activeTrip?.budget ?? 0)
  const pct = budget > 0 ? Math.min(100, Math.round((spent / budget) * 100)) : 0
  const upcoming = (detail?.itineraryItems ?? []).slice(0, 3)
  const nextCity = upcoming[0]?.city ?? activeTrip?.cities[0] ?? '—'

  return (
    <div className="page dashboard-page">
      <header className="page-header">
        <div><span className="eyebrow">Mi próximo viaje</span><h1>{activeTrip?.title}</h1></div>
        <div className="header-actions">
          {activeTrip && (
            <button className="secondary-button" onClick={() => setEditingTrip(true)}>
              <Pencil size={16} /> Editar viaje
            </button>
          )}
          <button className="primary-button compact" onClick={() => setShowForm(true)}>
            <Plus size={17} /> Nuevo viaje
          </button>
        </div>
      </header>

      {error && <div className="auth-error">{error}</div>}

      {activeTrip && (
        <section className="hero-card" style={{ background: `linear-gradient(115deg, ${activeTrip.accent} 0%, #5b7fa3 90%)` }}>
          <div className="hero-copy">
            <span className="trip-chip">{activeTrip.companions === 1 ? 'Viaje solo' : `${activeTrip.companions} viajeros`}</span>
            <h2>{activeTrip.title}</h2>
            <p>{activeTrip.cities.join(' · ') || 'Sin ciudades cargadas'}</p>
            <div className="hero-meta">
              <span><Calendar size={17} /> {formatRange(activeTrip.startDate, activeTrip.endDate)}</span>
              <span><Users size={17} /> {activeTrip.companions} {activeTrip.companions === 1 ? 'viajero' : 'viajeros'}</span>
            </div>
          </div>
          <div className="countdown"><strong>{daysUntil(activeTrip.startDate)}</strong><span>días</span></div>
        </section>
      )}

      <section className="stats-grid">
        <article className="stat-card">
          <div className="stat-icon orange"><MapPin size={20} /></div>
          <div><span>Próxima ciudad</span><strong>{nextCity}</strong><small>{upcoming[0] ? formatRange(upcoming[0].date, upcoming[0].date).split(' — ')[0] : 'Sin fecha'}</small></div>
        </article>
        <article className="stat-card">
          <div className="stat-icon blue"><CircleDollarSign size={20} /></div>
          <div><span>Gastado</span><strong>{formatMoney(spent, activeTrip?.currency)}</strong><small>{pct}% del presupuesto</small></div>
        </article>
        <article className="stat-card">
          <div className="stat-icon green"><Calendar size={20} /></div>
          <div><span>Duración</span><strong>{daysUntil(activeTrip!.endDate) - daysUntil(activeTrip!.startDate) || upcoming.length} días</strong><small>{activeTrip?.cities.length ?? 0} ciudades</small></div>
        </article>
      </section>

      <div className="dashboard-columns">
        <section className="panel">
          <div className="panel-heading">
            <div><span className="eyebrow">Próximos días</span><h3>Itinerario</h3></div>
            <button className="text-button" onClick={() => navigate('/itinerary')}>Ver todo <ChevronRight size={15} /></button>
          </div>
          <div className="timeline">
            {upcoming.length === 0 && <p className="muted-note">Todavía no cargaste itinerario.</p>}
            {upcoming.map((item) => (
              <div className="timeline-row" key={item.id}>
                <time><strong>{dayNumber(item.date)}</strong><span>{monthShort(item.date)}</span></time>
                <div className="timeline-icon plane"><Plane size={18} /></div>
                <div><span>{item.detail || item.type}</span><strong>{item.title}</strong></div>
                <b>{item.status === 'CONFIRMED' ? 'OK' : 'Por confirmar'}</b>
              </div>
            ))}
          </div>
        </section>

        <section className="panel">
          <div className="panel-heading"><div><span className="eyebrow">Mis viajes</span><h3>Planificados</h3></div></div>
          <div className="trip-list">
            {trips.map((trip) => (
              <button className="trip-row" key={trip.id} onClick={() => { selectTrip(trip.id); navigate('/itinerary') }}>
                <div className="trip-cover" style={{ background: trip.accent }}><MapPin size={22} /></div>
                <div><strong>{trip.title}</strong><span>{formatRange(trip.startDate, trip.endDate)}</span></div>
                <ArrowRight size={18} />
              </button>
            ))}
          </div>
        </section>
      </div>

      {showForm && (
        <TripFormModal
          onClose={() => setShowForm(false)}
          onSaved={async (t) => { setShowForm(false); await refresh(); selectTrip(t.id) }}
        />
      )}

      {editingTrip && activeTrip && (
        <TripFormModal
          trip={activeTrip}
          onClose={() => setEditingTrip(false)}
          onSaved={async () => { setEditingTrip(false); await refresh() }}
        />
      )}
    </div>
  )
}
