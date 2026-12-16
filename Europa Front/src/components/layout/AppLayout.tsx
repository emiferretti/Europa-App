import { NavLink, Outlet } from 'react-router-dom'
import { CalendarRange, CircleDollarSign, LayoutDashboard, LogOut, MapPin, Plane } from 'lucide-react'
import { useAuth } from '../../features/auth/AuthContext'
import { useTrips } from '../../features/trip/TripContext'

const navItems = [
  { to: '/', label: 'Inicio', icon: LayoutDashboard, end: true },
  { to: '/itinerary', label: 'Itinerario', icon: CalendarRange, end: false },
  { to: '/map', label: 'Mapa', icon: MapPin, end: false },
  { to: '/expenses', label: 'Gastos', icon: CircleDollarSign, end: false },
]

export default function AppLayout() {
  const { user, signOut } = useAuth()
  const { trips, activeTrip, selectTrip } = useTrips()

  const initial = (user?.name || user?.email || '?').charAt(0).toUpperCase()

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <span className="brand-mark"><Plane size={18} /></span>
          Europa
        </div>

        {trips.length > 1 && (
          <select
            className="trip-select"
            value={activeTrip?.id ?? ''}
            onChange={(e) => selectTrip(e.target.value)}
          >
            {trips.map((trip) => (
              <option key={trip.id} value={trip.id}>{trip.title}</option>
            ))}
          </select>
        )}

        <nav className="side-nav">
          {navItems.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) => (isActive ? 'nav-item active' : 'nav-item')}
            >
              <Icon size={19} /> {label}
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-footer">
          <button className="avatar-button" title={user?.email}>
            <span>{initial}</span>
          </button>
          <button className="icon-button" onClick={signOut} title="Cerrar sesión">
            <LogOut size={18} />
          </button>
        </div>
      </aside>

      <main className="main-content">
        <Outlet />
      </main>

      <nav className="bottom-nav">
        {navItems.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) => (isActive ? 'bottom-item active' : 'bottom-item')}
          >
            <Icon size={20} /> {label}
          </NavLink>
        ))}
      </nav>
    </div>
  )
}
