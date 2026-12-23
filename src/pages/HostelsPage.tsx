import { useState } from 'react'
import { Building2, Plus } from 'lucide-react'
import { Field, Modal, PageTitle, RecordForm, newId, useToast } from '../components/ui'
import { useHostel } from '../context/HostelContext'

const COLORS = ['maple', 'cedar', 'willow']

export default function HostelsPage() {
  const { hostels, users, save } = useHostel()
  const [open, setOpen] = useState(false)
  const { flash, toast } = useToast()

  return (
    <>
      <PageTitle eyebrow="CAMPUS DIRECTORY" title="Hostels" description="The residents come from the people list, so the numbers are always current." action={<button className="primary-btn" onClick={() => setOpen(true)}><Plus size={17} /> Add a hostel</button>} />
      <div className="hostel-grid">
        {hostels.map((hostel, index) => {
          const people = users.filter((item) => item.role === 'Student' && item.hostel === hostel.name).length
          const warden = users.find((item) => item.role === 'Warden' && item.hostel === hostel.name)
          return (
            <article className="hostel-card" key={hostel.id}>
              <div className={`hostel-card-art art-${COLORS[index % COLORS.length]}`}><Building2 size={36} /></div>
              <div className="hostel-card-content">
                <span className="eyebrow">{hostel.location}</span>
                <h3>{hostel.name}</h3>
                <p className="hostel-warden">Warden: {warden?.name ?? 'not assigned'}</p>
                <div className="occupancy-row"><span>Residents</span><strong>{people} <small>/ {hostel.capacity}</small></strong></div>
                <div className="occupancy-bar"><i style={{ width: `${Math.min(100, (100 * people) / hostel.capacity)}%` }} /></div>
              </div>
            </article>
          )
        })}
      </div>
      {open && (
        <Modal title="Add a hostel" close={() => setOpen(false)}>
          <RecordForm submitLabel="Add hostel" onSave={async (value) => {
            if (hostels.some((item) => item.name.toLowerCase() === value('name').toLowerCase())) throw new Error('A hostel with this name exists.')
            await save('hostels', { id: newId('H'), name: value('name'), location: value('location'), capacity: Number(value('capacity')) })
            setOpen(false)
            flash('Hostel added.')
          }}>
            <Field label="Hostel name"><input name="name" required maxLength={80} /></Field>
            <Field label="Campus location"><input name="location" required maxLength={80} /></Field>
            <Field label="Number of beds"><input name="capacity" type="number" min="1" max="5000" required /></Field>
          </RecordForm>
        </Modal>
      )}
      {toast}
    </>
  )
}
