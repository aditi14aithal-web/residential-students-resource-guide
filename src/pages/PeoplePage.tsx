import { useState } from 'react'
import { ClipboardList, Plus, Search, Users } from 'lucide-react'
import { EmptyState, Field, Metric, Modal, PageTitle, Panel, RecordForm, initials, matches, newId, useSteps, useToast } from '../components/ui'
import { useHostel } from '../context/HostelContext'
import type { Role } from '../types'

export default function PeoplePage() {
  const { user, users, hostels, complaints, leaves, save } = useHostel()
  const [search, setSearch] = useState('')
  const [open, setOpen] = useState(false)
  const { flash, toast } = useToast()
  const admin = user?.role === 'Admin'
  const people = users.filter((item) => matches(search, item.name, item.role, item.hostel, item.email, item.room))
  const { visible, more } = useSteps(people)

  return (
    <>
      <PageTitle eyebrow={admin ? 'PEOPLE' : 'YOUR COMMUNITY'} title={admin ? 'People' : 'Residents'} description={admin ? 'Students, wardens and administrators of all hostels.' : `The people in ${user?.hostel}.`} action={admin ? <button className="primary-btn" onClick={() => setOpen(true)}><Plus size={17} /> Add a person</button> : undefined} />
      <div className="people-summary">
        <Metric label="Students" value={users.filter((item) => item.role === 'Student').length} note={admin ? 'In all hostels' : 'In your hostel'} icon={Users} tone="blue" />
        <Metric label="Wardens" value={users.filter((item) => item.role === 'Warden').length} note={admin ? 'One for each hostel' : 'In your hostel'} icon={Users} tone="green" />
        <Metric label="Requests" value={complaints.length + leaves.length} note="Complaints and leave" icon={ClipboardList} tone="violet" />
      </div>
      <Panel title="Directory" action={<label className="table-search"><Search size={16} /><input aria-label="Search people" placeholder="Search people..." value={search} onChange={(event) => setSearch(event.target.value)} /></label>}>
        <div className="table-scroll">
          <table>
            <thead><tr><th>PERSON</th><th>ROLE</th><th>HOSTEL</th><th>ROOM</th><th>EMAIL</th></tr></thead>
            <tbody>
              {visible.map((person) => (
                <tr key={person.id}>
                  <td><div className="person-cell"><span className="avatar avatar-small">{initials(person.name)}</span><strong>{person.name}</strong></div></td>
                  <td><span className={`role-pill role-${person.role.toLowerCase()}`}>{person.role}</span></td>
                  <td>{person.hostel}</td>
                  <td>{person.room || 'Not assigned'}</td>
                  <td>{person.email}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {people.length === 0 && <EmptyState text="No person agrees with your search." />}
        </div>
        {more}
      </Panel>
      {open && (
        <Modal title="Add a person" close={() => setOpen(false)}>
          <RecordForm submitLabel="Create account" onSave={async (value) => {
            await save('users', { id: newId('U'), name: value('name'), email: value('email'), role: value('role') as Role, hostel: value('hostel'), room: value('room') })
            setOpen(false)
            flash(`${value('name')} can sign in now.`)
          }}>
            <Field label="Full name"><input name="name" required maxLength={80} /></Field>
            <Field label="Role"><select name="role"><option>Student</option><option>Warden</option></select></Field>
            <Field label="Email address"><input name="email" type="email" required maxLength={120} /></Field>
            <Field label="Hostel"><select name="hostel">{hostels.map((item) => <option key={item.id}>{item.name}</option>)}</select></Field>
            <Field label="Room"><input name="room" placeholder="Example: B-204" required maxLength={40} /></Field>
          </RecordForm>
        </Modal>
      )}
      {toast}
    </>
  )
}
