import { Navigate, Outlet } from 'react-router-dom'
import { useHostel } from '../context/HostelContext'
import type { Role } from '../types'

export default function RoleRoute({ role }: { role: Role }) {
  const { user } = useHostel()
  if (!user) return <Navigate to="/login" replace />
  if (user.role !== role) return <Navigate to={`/${user.role.toLowerCase()}`} replace />
  return <Outlet />
}
