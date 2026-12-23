import { Navigate, Route, Routes } from 'react-router-dom'
import DashboardLayout from './components/DashboardLayout'
import RoleRoute from './components/RoleRoute'
import { useHostel } from './context/HostelContext'
import EventsPage from './pages/EventsPage'
import ForumPage from './pages/ForumPage'
import HostelsPage from './pages/HostelsPage'
import LoginPage from './pages/LoginPage'
import MenuPage from './pages/MenuPage'
import NoticesPage from './pages/NoticesPage'
import OverviewPage from './pages/OverviewPage'
import PeoplePage from './pages/PeoplePage'
import RequestsPage from './pages/RequestsPage'

function LandingRedirect() {
  const { user } = useHostel()
  return <Navigate to={user ? `/${user.role.toLowerCase()}` : '/login'} replace />
}

export default function App() {
  const { ready, loadError, retry } = useHostel()
  if (loadError) {
    return <div className="start-screen" role="alert"><strong>The portal did not open</strong><p>{loadError}</p><button className="primary-btn" onClick={retry}>Try again</button></div>
  }
  if (!ready) return <div className="start-screen" role="status"><p>Opening the residence portal…</p></div>

  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/student" element={<RoleRoute role="Student" />}>
        <Route element={<DashboardLayout />}>
          <Route index element={<OverviewPage />} />
          <Route path="menu" element={<MenuPage />} />
          <Route path="complaints" element={<RequestsPage key="complaints" show="complaints" />} />
          <Route path="leave" element={<RequestsPage key="leave" show="leave" />} />
          <Route path="laundry" element={<RequestsPage key="laundry" show="laundry" />} />
          <Route path="events" element={<EventsPage />} />
          <Route path="notices" element={<NoticesPage />} />
          <Route path="forum" element={<ForumPage />} />
        </Route>
      </Route>
      <Route path="/warden" element={<RoleRoute role="Warden" />}>
        <Route element={<DashboardLayout />}>
          <Route index element={<OverviewPage />} />
          <Route path="complaints" element={<RequestsPage key="complaints" show="complaints" />} />
          <Route path="leave" element={<RequestsPage key="leave" show="leave" />} />
          <Route path="laundry" element={<RequestsPage key="laundry" show="laundry" />} />
          <Route path="residents" element={<PeoplePage />} />
          <Route path="notices" element={<NoticesPage />} />
        </Route>
      </Route>
      <Route path="/admin" element={<RoleRoute role="Admin" />}>
        <Route element={<DashboardLayout />}>
          <Route index element={<OverviewPage />} />
          <Route path="hostels" element={<HostelsPage />} />
          <Route path="people" element={<PeoplePage />} />
          <Route path="menu" element={<MenuPage />} />
          <Route path="events" element={<EventsPage />} />
          <Route path="notices" element={<NoticesPage />} />
          <Route path="requests" element={<RequestsPage key="all" show="all" />} />
        </Route>
      </Route>
      <Route path="*" element={<LandingRedirect />} />
    </Routes>
  )
}
