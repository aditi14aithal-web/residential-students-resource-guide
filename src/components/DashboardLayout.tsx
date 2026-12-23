import { useState } from 'react'
import { shortDay, isoDay, weekday } from '../lib/dates'
import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { Bell, CalendarDays, CheckSquare, CircleHelp, ClipboardList, Home, LogOut, Menu, MessageCircle, Megaphone, Shield, Shirt, Users, Utensils, X, Building2 } from 'lucide-react'
import { useHostel } from '../context/HostelContext'
import { initials } from './ui'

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
  const { user, logout, complaints, leaves, notices, kind } = useHostel()
  const [mobileOpen, setMobileOpen] = useState(false)
  const navigate = useNavigate()
  if (!user) return null
  const home = `/${user.role.toLowerCase()}`
  const student = user.role === 'Student'
  const news = student
    ? notices.filter((item) => item.urgent).length
    : complaints.filter((item) => item.status === 'Pending').length + leaves.filter((item) => item.status === 'Pending').length
  const newsPath = student ? '/student/notices' : user.role === 'Warden' ? '/warden/complaints' : '/admin/requests'
  const go = (path: string) => { setMobileOpen(false); navigate(path) }

  return (
    <div className="app-shell">
      {mobileOpen && <button className="mobile-scrim" aria-label="Close navigation" onClick={() => setMobileOpen(false)} />}
      <aside className={`sidebar ${mobileOpen ? 'sidebar-open' : ''}`}>
        <div className="brand-lockup">
          <div className="brand-mark"><Shield size={20} fill="currentColor" /></div>
          <div className="brand-name"><strong>BMSCE</strong><span>RESIDENCE PORTAL</span></div>
          <button className="icon-btn sidebar-close" onClick={() => setMobileOpen(false)} aria-label="Close menu"><X size={18} /></button>
        </div>
        <div className="hostel-switch"><div className="hostel-icon"><Building2 size={17} /></div><div><strong>{user.hostel}</strong><span>{user.role} workspace</span></div></div>
        <nav className="side-nav" aria-label="Main">
          {links[user.role].map(({ label, path, icon: Icon }) => (
            <NavLink key={path} to={path} end={path === home} onClick={() => setMobileOpen(false)} className={({ isActive }) => `nav-link ${isActive ? 'nav-active' : ''}`}>
              <Icon size={18} strokeWidth={1.8} /><span>{label}</span>
              {label === 'Complaints' && user.role === 'Warden' && <i className="nav-count">{complaints.filter((item) => item.status !== 'Resolved').length}</i>}
            </NavLink>
          ))}
        </nav>
        <div className="sidebar-bottom">
          {student && <div className="help-card"><strong><CircleHelp size={16} /> Do you need help?</strong><button onClick={() => go('/student/complaints')}>Send a complaint <span>↗</span></button></div>}
          <div className="profile-row">
            <div className="avatar">{initials(user.name)}</div>
            <div className="profile-copy"><strong>{user.name}</strong><span>{user.role} account</span></div>
            <button className="icon-btn" onClick={logout} aria-label="Sign out" title="Sign out"><LogOut size={17} /></button>
          </div>
        </div>
      </aside>
      <main className="main-panel">
        <header className="topbar">
          <button className="icon-btn mobile-menu" onClick={() => setMobileOpen(true)} aria-label="Open menu"><Menu size={20} /></button>
          <div className="breadcrumb"><span>Residence portal</span><span className="crumb-slash">/</span><strong>{user.role} workspace</strong></div>
          <div className="top-actions">
            <div className="date-pill"><CalendarDays size={15} /> {weekday(isoDay())}, {shortDay(isoDay())}</div>
            <button className="notification-btn" aria-label={student ? `${news} urgent notices` : `${news} requests without an answer`} onClick={() => go(newsPath)}><Bell size={19} />{news > 0 && <i>{news > 9 ? '9+' : news}</i>}</button>
          </div>
        </header>
        <div className="page-content"><Outlet /></div>
        <footer className="footer-note">BMSCE Residence Portal <span>{kind === 'server' ? 'Connected to the Java server' : 'Online demo: changes stay in this browser'}</span></footer>
      </main>
    </div>
  )
}
