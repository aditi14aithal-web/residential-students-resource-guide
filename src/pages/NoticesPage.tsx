import { useState } from 'react'
import { ArrowUpRight, CalendarDays, CircleAlert, MessageCircle, Plus, X } from 'lucide-react'
import { EmptyState, Field, Modal, PageTitle, RecordForm, newId, useToast } from '../components/ui'
import { useHostel } from '../context/HostelContext'
import { when } from '../lib/dates'

export default function NoticesPage() {
  const { user, notices, save, remove } = useHostel()
  const [open, setOpen] = useState(false)
  const { flash, run, toast } = useToast()
  const admin = user?.role === 'Admin'
  const urgent = notices.find((item) => item.urgent)

  return (
    <>
      <PageTitle eyebrow="GOOD TO KNOW" title="Notices" description="Important information from the residence office." action={admin ? <button className="primary-btn" onClick={() => setOpen(true)}><Plus size={17} /> Create notice</button> : undefined} />
      {urgent && <div className="urgent-banner"><div className="urgent-icon"><CircleAlert size={19} /></div><div><strong>Needs your attention</strong><span>{urgent.title}</span></div><span className="urgent-tag">URGENT</span></div>}
      {notices.length === 0 && <EmptyState text="There are no notices." />}
      <div className="notice-list">
        {notices.map((notice) => (
          <article className={`notice-card ${notice.urgent ? 'notice-urgent' : ''}`} key={notice.id}>
            <div className={`notice-icon ${notice.urgent ? 'notice-icon-urgent' : ''}`}>{notice.urgent ? <CircleAlert size={19} /> : <MessageCircle size={19} />}</div>
            <div className="notice-content">
              {notice.urgent && <span className="notice-urgent-label">URGENT</span>}
              <h3>{notice.title}</h3>
              <p>{notice.body}</p>
              <span className="notice-date"><CalendarDays size={14} /> {when(notice.createdAt)}</span>
            </div>
            {admin && <button className="delete-link" aria-label={`Remove ${notice.title}`} onClick={() => { if (window.confirm(`Delete "${notice.title}"?`)) void run(remove('notices', notice.id), 'Notice deleted.') }}><X size={16} /> Remove</button>}
          </article>
        ))}
      </div>
      {open && (
        <Modal title="Publish a notice" close={() => setOpen(false)}>
          <RecordForm submitLabel={<>Publish notice <ArrowUpRight size={16} /></>} onSave={async (value, data) => {
            await save('notices', { id: newId('N'), title: value('title'), body: value('body'), createdAt: new Date().toISOString(), urgent: data.get('urgent') === 'on' })
            setOpen(false)
            flash('All residents can see the notice.')
          }}>
            <Field label="Title"><input name="title" required minLength={4} maxLength={120} /></Field>
            <Field label="Message"><textarea name="body" rows={4} required minLength={10} maxLength={1000} /></Field>
            <label className="checkbox-field"><input type="checkbox" name="urgent" /> Mark as urgent</label>
          </RecordForm>
        </Modal>
      )}
      {toast}
    </>
  )
}
