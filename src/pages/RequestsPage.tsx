import { useState } from 'react'
import { ArrowUpRight, CircleAlert, Plus } from 'lucide-react'
import ComplaintsTable from '../components/ComplaintsTable'
import LaundryTable from '../components/LaundryTable'
import LeavesTable from '../components/LeavesTable'
import { Field, Modal, PageTitle, RecordForm, newId, useToast } from '../components/ui'
import { useHostel } from '../context/HostelContext'
import { isoDay } from '../lib/dates'
import { shrinkImage } from '../lib/image'

type Show = 'complaints' | 'leave' | 'laundry' | 'all'

const TEXT: Record<Show, { title: string; button: string; form: string }> = {
  complaints: { title: 'Complaints', button: 'New complaint', form: 'Tell us what needs attention' },
  leave: { title: 'Leave applications', button: 'Apply for leave', form: 'Plan time away' },
  laundry: { title: 'Laundry requests', button: 'Request pickup', form: 'Schedule a laundry pickup' },
  all: { title: 'Request monitor', button: '', form: '' },
}

export default function RequestsPage({ show }: { show: Show }) {
  const { user, complaints, leaves, laundry, save } = useHostel()
  const [open, setOpen] = useState(false)
  const { flash, run, toast } = useToast()
  if (!user) return null
  const student = user.role === 'Student'
  const text = TEXT[show]
  const owner = () => ({ student: user.name, room: user.room, hostel: user.hostel, createdAt: new Date().toISOString() })
  const finish = (message: string) => { setOpen(false); flash(message) }

  return (
    <>
      <PageTitle
        eyebrow={student ? 'YOUR RESIDENCE, TAKEN CARE OF' : 'RESIDENT SERVICES'}
        title={text.title}
        description={student ? 'Keep track of your requests and reach out whenever you need.' : show === 'all' ? 'All complaints and leave requests from every hostel.' : `Requests from the residents of ${user.hostel}.`}
        action={student ? <button className="primary-btn" onClick={() => setOpen(true)}><Plus size={17} /> {text.button}</button> : undefined}
      />

      {student && (
        <div className="request-summary">
          <div><strong>{complaints.filter((item) => item.status !== 'Resolved').length}</strong><span>Open complaints</span></div>
          <div><strong>{leaves.filter((item) => item.status === 'Pending').length}</strong><span>Pending leaves</span></div>
          <div><strong>{laundry.filter((item) => item.status !== 'Delivered').length}</strong><span>Active laundry</span></div>
          <div className="request-tip"><CircleAlert size={18} /><span>Is it an emergency?<br /><strong>Go to the warden office now.</strong></span></div>
        </div>
      )}

      {(show === 'complaints' || show === 'all') && <ComplaintsTable run={run} />}
      {(show === 'leave' || show === 'all') && <LeavesTable run={run} />}
      {show === 'laundry' && <LaundryTable run={run} />}

      {open && show === 'complaints' && (
        <Modal title={text.form} close={() => setOpen(false)}>
          <RecordForm
            submitLabel={<>Submit request <ArrowUpRight size={16} /></>}
            onSave={async (value, data) => {
              const file = data.get('attachment')
              let attachment: string | undefined
              if (file instanceof File && file.size > 0) {
                attachment = await shrinkImage(file).catch(() => { throw new Error('This file is not a photo that the browser can open.') })
              }
              await save('complaints', { id: newId('C'), ...owner(), title: value('title'), category: value('category'), description: value('description'), status: 'Pending', reply: '', ...(attachment && { attachment }) })
              finish('Your warden can see the complaint now.')
            }}
          >
            <Field label="Complaint title"><input name="title" placeholder="Example: Light does not work" required minLength={4} maxLength={120} /></Field>
            <Field label="Category"><select name="category"><option>Maintenance</option><option>Facilities</option><option>Internet</option><option>Food</option><option>Housekeeping</option><option>Security</option></select></Field>
            <Field label="What happened?"><textarea name="description" rows={4} required minLength={10} maxLength={1000} placeholder="Give a few details so we can help..." /></Field>
            <Field label="Photo (optional)"><input name="attachment" type="file" accept="image/*" /></Field>
          </RecordForm>
        </Modal>
      )}

      {open && show === 'leave' && (
        <Modal title={text.form} close={() => setOpen(false)}>
          <RecordForm
            submitLabel={<>Submit request <ArrowUpRight size={16} /></>}
            onSave={async (value) => {
              if (value('end') < value('start')) throw new Error('The return date must not be before the start date.')
              await save('leaves', { id: newId('L'), ...owner(), destination: value('destination'), reason: value('reason'), start: value('start'), end: value('end'), status: 'Pending', remarks: '' })
              finish('Your leave request is with the warden.')
            }}
          >
            <div className="field-pair">
              <Field label="Leaving on"><input name="start" type="date" required min={isoDay()} /></Field>
              <Field label="Returning on"><input name="end" type="date" required min={isoDay()} /></Field>
            </div>
            <Field label="Destination"><input name="destination" placeholder="City or place" required maxLength={80} /></Field>
            <Field label="Reason for leave"><textarea name="reason" rows={3} required minLength={4} maxLength={500} /></Field>
          </RecordForm>
        </Modal>
      )}

      {open && show === 'laundry' && (
        <Modal title={text.form} close={() => setOpen(false)}>
          <RecordForm
            submitLabel={<>Submit request <ArrowUpRight size={16} /></>}
            onSave={async (value) => {
              await save('laundry', { id: newId('W'), ...owner(), type: value('type'), quantity: Number(value('quantity')), collection: value('collection'), status: 'Requested' })
              finish('The laundry team has your request.')
            }}
          >
            <Field label="Service"><select name="type"><option>Wash &amp; fold</option><option>Dry cleaning</option><option>Ironing only</option></select></Field>
            <Field label="Number of pieces"><input type="number" name="quantity" min="1" max="40" defaultValue="5" required /></Field>
            <Field label="Pickup date"><input type="date" name="collection" required min={isoDay()} /></Field>
          </RecordForm>
        </Modal>
      )}
      {toast}
    </>
  )
}
