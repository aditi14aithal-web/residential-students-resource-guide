import { Link } from 'react-router-dom'
import { ArrowUpRight, Building2, CalendarDays, ClipboardList, MapPin, Megaphone, Shirt, Users } from 'lucide-react'
import StatusBadge from '../components/StatusBadge'
import { EmptyState, Metric, Panel, initials } from '../components/ui'
import { useHostel } from '../context/HostelContext'
import { addDays, clock, greeting, isoDay, longDay, shortDay, weekday, when } from '../lib/dates'

const percent = (part: number, total: number) => total === 0 ? 0 : Math.round((100 * part) / total)

export default function OverviewPage() {
  const { user, users, hostels, complaints, leaves, laundry, notices, events } = useHostel()
  if (!user) return null
  const student = user.role === 'Student'
  const admin = user.role === 'Admin'
  const today = isoDay()
  const openComplaints = complaints.filter((item) => item.status !== 'Resolved')
  const pendingLeaves = leaves.filter((item) => item.status === 'Pending')
  const activeLaundry = laundry.filter((item) => item.status !== 'Delivered')
  const residents = users.filter((item) => item.role === 'Student')
  const nextEvent = events.find((item) => item.date >= today)
  const news = notices[0]
  const warden = users.find((item) => item.role === 'Warden')
  const requestsPath = student ? '/student/complaints' : admin ? '/admin/requests' : '/warden/complaints'
  const list = [
    ...(student ? complaints : openComplaints).slice(0, 3).map((item) => ({ id: item.id, title: item.title, detail: student ? `Complaint · ${when(item.createdAt)}` : `${item.student} · ${item.hostel} · ${item.room}`, status: item.status, leave: false })),
    ...(student ? leaves : pendingLeaves).slice(0, 2).map((item) => ({ id: item.id, title: `Leave to ${item.destination}`, detail: `${student ? '' : `${item.student} · `}${shortDay(item.start)} – ${shortDay(item.end)}`, status: item.status, leave: true })),
  ]
  const rates = [
    { label: 'Complaints resolved', value: percent(complaints.length - openComplaints.length, complaints.length) },
    { label: 'Leave requests answered', value: percent(leaves.length - pendingLeaves.length, leaves.length) },
    { label: 'Laundry delivered', value: percent(laundry.length - activeLaundry.length, laundry.length) },
  ]

  return (
    <>
      <div className="welcome-banner">
        <div className="welcome-copy">
          <span className="eyebrow">{longDay(today)}</span>
          <h1>{greeting()}, {user.name.split(' ')[0]}</h1>
          <p>{student ? 'Your requests, your food and your hostel news in one place.' : admin ? 'This is the state of all hostels today.' : 'These requests need your answer today.'}</p>
          <div className="welcome-tags"><span><MapPin size={14} /> {user.hostel}</span>{student && <><span className="tag-divider">·</span><span>Room {user.room}</span></>}</div>
        </div>
        <div className="welcome-illustration" aria-hidden="true"><div className="illustration-halo" /><div className="illustration-house"><span className="house-roof" /><span className="house-body"><i /><i /><b /></span></div><span className="leaf leaf-one" /><span className="leaf leaf-two" /><span className="sun-dot" /></div>
      </div>

      <div className="metrics-grid">
        {student ? (
          <>
            <Metric label="My open requests" value={openComplaints.length + pendingLeaves.length} note="Complaints and leave" icon={ClipboardList} tone="blue" />
            <Metric label="Next event" value={nextEvent ? shortDay(nextEvent.date) : 'None'} note={nextEvent?.title ?? 'No event is planned'} icon={CalendarDays} tone="violet" />
            <Metric label="Notices" value={notices.length} note={`${notices.filter((item) => item.urgent).length} urgent`} icon={Megaphone} tone="green" />
            <Metric label="Active laundry" value={activeLaundry.length} note={activeLaundry[0]?.status ?? 'All clothes delivered'} icon={Shirt} tone="amber" />
          </>
        ) : (
          <>
            {admin
              ? <Metric label="Hostels" value={hostels.length} note={`${residents.length} students live here`} icon={Building2} tone="blue" />
              : <Metric label="Residents" value={residents.length} note={user.hostel} icon={Users} tone="blue" />}
            <Metric label="Open complaints" value={openComplaints.length} note={`${complaints.filter((item) => item.status === 'Pending').length} have no answer`} icon={ClipboardList} tone="amber" />
            <Metric label="Leave requests" value={pendingLeaves.length} note="Wait for a review" icon={CalendarDays} tone="violet" />
            <Metric label="Active laundry" value={activeLaundry.length} note="Not delivered" icon={Shirt} tone="green" />
          </>
        )}
      </div>

      <div className="overview-grid">
        <Panel title={student ? 'Your requests' : 'Needs an answer'} action={<Link className="panel-link" to={requestsPath}>View all <ArrowUpRight size={14} /></Link>} className="overview-main-panel">
          <div className="activity-list">
            {list.map((item) => (
              <div className="activity-row" key={item.id}>
                <div className={`activity-icon ${item.leave ? 'activity-icon-green' : ''}`}>{item.leave ? <CalendarDays size={17} /> : <ClipboardList size={17} />}</div>
                <div className="activity-copy"><strong>{item.title}</strong><span>{item.detail}</span></div>
                <StatusBadge>{item.status}</StatusBadge>
              </div>
            ))}
            {list.length === 0 && <EmptyState text={student ? 'You have no requests.' : 'All requests have an answer.'} />}
          </div>
        </Panel>
        <div className="overview-side">
          {student ? (
            <Panel title="Your warden">
              {warden && <div className="warden-note"><div className="warden-avatar">{initials(warden.name)}</div><div><strong>{warden.name}</strong><span>{warden.email}</span></div></div>}
              {news && <div className="warden-message">{news.title}: {news.body}</div>}
            </Panel>
          ) : (
            <Panel title="Work complete">
              <div className="pulse-list">
                {rates.map((rate) => [
                  <div key={rate.label}><span>{rate.label}</span><strong>{rate.value}%</strong></div>,
                  <div className="pulse-bar" key={`${rate.label} bar`}><i style={{ width: `${rate.value}%` }} /></div>,
                ])}
              </div>
            </Panel>
          )}
          <div className="upcoming-card">
            <div className="upcoming-top"><span><CalendarDays size={15} /> NEXT EVENT</span></div>
            <h3>{nextEvent?.title ?? 'No event is planned'}</h3>
            {nextEvent && <p>{shortDay(nextEvent.date)}, {clock(nextEvent.time)} · {nextEvent.location}</p>}
          </div>
        </div>
      </div>

      {admin && (
        <div className="admin-analytics">
          <WeekChart times={[...complaints, ...leaves, ...laundry].map((item) => item.createdAt)} />
          <Panel title="By request type">
            <div className="type-breakdown">
              <div><span className="break-dot break-blue" />Complaints<strong>{complaints.length}</strong></div>
              <div><span className="break-dot break-green" />Leave requests<strong>{leaves.length}</strong></div>
              <div><span className="break-dot break-amber" />Laundry<strong>{laundry.length}</strong></div>
            </div>
          </Panel>
        </div>
      )}
    </>
  )
}

function WeekChart({ times }: { times: string[] }) {
  const days = Array.from({ length: 7 }, (_, index) => addDays(isoDay(), index - 6))
  const counts = days.map((day) => times.filter((time) => isoDay(new Date(time)) === day).length)
  const top = Math.max(1, ...counts)
  return (
    <Panel title="New requests each day" action={<span className="chart-period">Last 7 days</span>}>
      <div className="chart-bars">
        <div className="bar-plot">
          {days.map((day, index) => (
            <div className="bar-column" key={day} title={`${shortDay(day)}: ${counts[index]} requests`}>
              <div className="bar-space"><b>{counts[index]}</b><div style={{ height: `${(100 * counts[index]) / top}%` }} /></div>
              <span>{weekday(day).slice(0, 3)}</span>
            </div>
          ))}
        </div>
      </div>
    </Panel>
  )
}
