import { Navigate, Route, Routes } from 'react-router-dom'
import DashboardLayout from './components/DashboardLayout'
import RoleRoute from './components/RoleRoute'
import LoginPage from './pages/LoginPage'
import WorkspacePage from './pages/WorkspacePage'
import { useHostel } from './context/HostelContext'

function LandingRedirect() {
  const { user } = useHostel()
  return <Navigate to={user ? `/${user.role.toLowerCase()}` : '/login'} replace />
}

export default function App() {
  return <Routes>
    <Route path="/login" element={<LoginPage />} />
    <Route element={<RoleRoute roles={['Student', 'Warden', 'Admin']} />}>
      <Route element={<DashboardLayout />}>
        <Route element={<RoleRoute roles={['Student']} />}>
          <Route path="/student" element={<WorkspacePage />} />
          <Route path="/student/menu" element={<WorkspacePage />} />
          <Route path="/student/complaints" element={<WorkspacePage />} />
          <Route path="/student/leave" element={<WorkspacePage />} />
          <Route path="/student/laundry" element={<WorkspacePage />} />
          <Route path="/student/events" element={<WorkspacePage />} />
          <Route path="/student/notices" element={<WorkspacePage />} />
          <Route path="/student/forum" element={<WorkspacePage />} />
        </Route>
        <Route element={<RoleRoute roles={['Warden']} />}>
          <Route path="/warden" element={<WorkspacePage />} />
          <Route path="/warden/complaints" element={<WorkspacePage />} />
          <Route path="/warden/leave" element={<WorkspacePage />} />
          <Route path="/warden/laundry" element={<WorkspacePage />} />
          <Route path="/warden/residents" element={<WorkspacePage />} />
          <Route path="/warden/notices" element={<WorkspacePage />} />
        </Route>
        <Route element={<RoleRoute roles={['Admin']} />}>
          <Route path="/admin" element={<WorkspacePage />} />
          <Route path="/admin/hostels" element={<WorkspacePage />} />
          <Route path="/admin/people" element={<WorkspacePage />} />
          <Route path="/admin/menu" element={<WorkspacePage />} />
          <Route path="/admin/events" element={<WorkspacePage />} />
          <Route path="/admin/notices" element={<WorkspacePage />} />
          <Route path="/admin/requests" element={<WorkspacePage />} />
        </Route>
      </Route>
    </Route>
    <Route path="/" element={<LandingRedirect />} />
    <Route path="*" element={<LandingRedirect />} />
  </Routes>
}
