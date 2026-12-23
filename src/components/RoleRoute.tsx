import { Navigate, Outlet } from 'react-router-dom'
import { useHostel } from '../context/HostelContext'
import type { Role } from '../types'

export default function RoleRoute({ roles }: { roles: Role[] }) {
  const { user } = useHostel()
  if (!user) return <Navigate to="/login" replace />
  if (!roles.includes(user.role) && user.role !== 'Admin') return <Navigate to={`/${user.role.toLowerCase()}`} replace />
  return <Outlet />
}
