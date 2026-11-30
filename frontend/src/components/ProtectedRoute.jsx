import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'

// Blocks guests from login-only pages; optionally restricts to one role, or to staff.
export default function ProtectedRoute({ role, staff }) {
  const { user, loading } = useAuth()
  const location = useLocation()

  if (loading) return null
  if (!user) return <Navigate to="/login" replace state={{ from: location }} />
  if (role && user.role !== role) return <Navigate to="/" replace />
  if (staff && !user.is_staff) return <Navigate to="/" replace />
  return <Outlet />
}