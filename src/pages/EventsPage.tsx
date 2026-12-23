import { useState } from 'react'
import { ArrowUpRight, Clock3, MapPin, Plus, X } from 'lucide-react'
import { EmptyState, Field, Modal, PageTitle, RecordForm, newId, useToast } from '../components/ui'
import { useHostel } from '../context/HostelContext'
import { clock, dayNumber, isoDay, monthName, weekday } from '../lib/dates'

export default function EventsPage() {
  const { user, events, save, remove } = useHostel()
  const [open, setOpen] = useState(false)
  const { flash, run, toast } = useToast()
  const admin = user?.role === 'Admin'
  const coming = events.filter((item) => item.date >= isoDay())

  return (
    <>
      <PageTitle eyebrow="LIFE AT THE HOSTEL" title="Events" description="Meet your neighbours and take a break from work." action={admin ? <button className="primary-btn" onClick={() => setOpen(true)}><Plus size={17} /> Create event</button> : undefined} />
      {coming.length === 0 && <EmptyState text="No events are planned." />}
      <div className="event-grid">
        {coming.map((event) => (
          <article className="event-card" key={event.id}>
            <div className="event-date"><span>{monthName(event.date)}</span><strong>{dayNumber(event.date)}</strong></div>
            <div className="event-content">
              <span className="event-kicker">{weekday(event.date).toUpperCase()}</span>
              <h3>{event.title}</h3>
              <p>{event.description}</p>
              <div className="event-details"><span><Clock3 size={15} />{clock(event.time)}</span><span><MapPin size={15} />{event.location}</span></div>
            </div>
            {admin && <button className="delete-link" aria-label={`Remove ${event.title}`} onClick={() => { if (window.confirm(`Delete "${event.title}"?`)) void run(remove('events', event.id), 'Event deleted.') }}><X size={16} /> Remove</button>}
          </article>
        ))}
      </div>
      {open && (
        <Modal title="Create an event" close={() => setOpen(false)}>
          <RecordForm submitLabel={<>Publish event <ArrowUpRight size={16} /></>} onSave={async (value) => {
            await save('events', { id: newId('E'), title: value('title'), date: value('date'), time: value('time'), location: value('location'), description: value('description') })
            setOpen(false)
            flash('Event published.')
          }}>
            <Field label="Event title"><input name="title" required minLength={4} maxLength={120} /></Field>
            <div className="field-pair">
              <Field label="Date"><input type="date" name="date" required min={isoDay()} /></Field>
              <Field label="Time"><input type="time" name="time" required /></Field>
            </div>
            <Field label="Location"><input name="location" required maxLength={80} /></Field>
            <Field label="Description"><textarea name="description" rows={3} required minLength={10} maxLength={1000} /></Field>
          </RecordForm>
        </Modal>
      )}
      {toast}
    </>
  )
}
