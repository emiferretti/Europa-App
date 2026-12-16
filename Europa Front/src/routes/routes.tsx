import { Navigate, Route, Routes } from 'react-router-dom'
import ProtectedRoute from '../components/ProtectedRoute'
import { TripProvider } from '../features/trip/TripContext'
import AppLayout from '../components/layout/AppLayout'
import AuthPage from '../pages/auth/AuthPage'
import Dashboard from '../pages/dashboard/Dashboard'
import Itinerary from '../pages/itinerary/Itinerary'
import MapPage from '../pages/map/MapPage'
import Expenses from '../pages/expenses/Expenses'

function ProtectedApp() {
  return (
    <TripProvider>
      <Routes>
        <Route element={<AppLayout />}>
          <Route index element={<Dashboard />} />
          <Route path="itinerary" element={<Itinerary />} />
          <Route path="map" element={<MapPage />} />
          <Route path="expenses" element={<Expenses />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </TripProvider>
  )
}

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<AuthPage />} />
      <Route path="/*" element={<ProtectedRoute><ProtectedApp /></ProtectedRoute>} />
    </Routes>
  )
}
