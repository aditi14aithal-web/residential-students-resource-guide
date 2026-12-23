import { useState } from 'react'
import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { Bell, CalendarDays, CheckSquare, ChevronDown, CircleHelp, ClipboardList, Home, LogOut, Menu, MessageCircle, Megaphone, Shield, Shirt, Users, Utensils, X, Building2 } from 'lucide-react'
import { useHostel } from '../context/HostelContext'

const links = {
  Student: [
    { label: 'Overview', path: '/student', icon: Home },
    { label: 'Mess menu', path: '/student/menu', icon: Utensils },
    { label: 'Complaints', path: '/student/complaints', icon: ClipboardList },
    { label: 'Leave requests', path: '/student/leave', icon: CalendarDays },
    { label: 'Laundry', path: '/student/laundry', icon: Shirt },
    { label: 'Events', path: '/student/events', icon: CalendarDays },
    { label: 'Notices', path: '/student/notices', icon: Megaphone },
    { label: 'Student forum', path: '/student/forum', icon: MessageCircle },
  ],
  Warden: [
    { label: 'Overview', path: '/warden', icon: Home },
    { label: 'Complaints', path: '/warden/complaints', icon: ClipboardList },
    { label: 'Leave approvals', path: '/warden/leave', icon: CheckSquare },
    { label: 'Laundry', path: '/warden/laundry', icon: Shirt },
    { label: 'Residents', path: '/warden/residents', icon: Users },
    { label: 'Notices', path: '/warden/notices', icon: Megaphone },
  ],
  Admin: [
    { label: 'Overview', path: '/admin', icon: Home },
    { label: 'Hostel management', path: '/admin/hostels', icon: Building2 },
    { label: 'People', path: '/admin/people', icon: Users },
    { label: 'Mess menu', path: '/admin/menu', icon: Utensils },
    { label: 'Events', path: '/admin/events', icon: CalendarDays },
    { label: 'Notices', path: '/admin/notices', icon: Megaphone },
    { label: 'Requests monitor', path: '/admin/requests', icon: ClipboardList },
  ],
}

export default function DashboardLayout() {
  const { user, logout, complaints, leaves, notices } = useHostel()
  const [mobileOpen, setMobileOpen] = useState(false)
  const navigate = useNavigate()
  if (!user) return null
  const items = links[user.role]
  const unread = complaints.filter((item) => item.status === 'Pending').length + leaves.filter((item) => item.status === 'Pending').length + notices.filter((item) => item.urgent).length
  const signOut = () => { logout(); navigate('/login') }

  return (
    <div className="app-shell">
      {mobileOpen && <button className="mobile-scrim" aria-label="Close navigation" onClick={() => setMobileOpen(false)} />}
      <aside className={`sidebar ${mobileOpen ? 'sidebar-open' : ''}`}>
        <div className="brand-lockup"><div className="brand-mark"><Shield size={20} fill="currentColor" /></div><div><strong>haven</strong><span>RESIDENCE PORTAL</span></div><button className="icon-btn sidebar-close" onClick={() => setMobileOpen(false)} aria-label="Close menu"><X size={18} /></button></div>
        <div className="side-label">WORKSPACE</div>
        <div className="hostel-switch"><div className="hostel-icon"><Building2 size={17} /></div><div><strong>{user.hostel}</strong><span>{user.role} workspace</span></div><ChevronDown size={16} /></div>
        <nav className="side-nav">
          {items.map(({ label, path, icon: Icon }) => <NavLink key={path} to={path} end={path === `/${user.role.toLowerCase()}`} onClick={() => setMobileOpen(false)} className={({ isActive }) => `nav-link ${isActive ? 'nav-active' : ''}`}><Icon size={18} strokeWidth={1.8} /><span>{label}</span>{label === 'Complaints' && user.role === 'Warden' && <i className="nav-count">{complaints.filter((item) => item.status !== 'Resolved').length}</i>}</NavLink>)}
        </nav>
        <div className="sidebar-bottom">
          <div className="help-card"><div className="help-icon"><CircleHelp size={17} /></div><strong>Need a hand?</strong><p>Our residence team is here to help.</p><button onClick={() => navigate(user.role === 'Student' ? '/student/complaints' : `/${user.role.toLowerCase()}/complaints`)}>Get support <span>↗</span></button></div>
          <button className="profile-row" onClick={signOut}><div className="avatar">{user.initials}</div><div className="profile-copy"><strong>{user.name}</strong><span>{user.role} account</span></div><LogOut size={17} className="logout-icon" /></button>
        </div>
      </aside>
      <main className="main-panel">
        <header className="topbar">
          <button className="icon-btn mobile-menu" onClick={() => setMobileOpen(true)} aria-label="Open menu"><Menu size={20} /></button>
          <div className="breadcrumb"><span>Residence portal</span><span className="crumb-slash">/</span><strong>{user.role} workspace</strong></div>
          <div className="top-actions"><div className="date-pill"><CalendarDays size={15} /> Wednesday, Nov 4</div><button className="notification-btn" aria-label={`${unread} notifications`} onClick={() => navigate(user.role === 'Student' ? '/student/notices' : user.role === 'Warden' ? '/warden' : '/admin')}><Bell size={19} /><i>{Math.min(unread, 9)}</i></button><button className="top-avatar" title={user.name}>{user.initials}</button></div>
        </header>
        <div className="page-content"><Outlet /></div>
        <footer className="footer-note">© 2026 Haven Residence <span>Thoughtful living, made simple.</span></footer>
      </main>
    </div>
  )
}
