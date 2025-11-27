import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '@/services/auth'

export default function RequireAuth() {
  const { token } = useAuth()
  return token ? <Outlet /> : <Navigate to="/login" replace />
}