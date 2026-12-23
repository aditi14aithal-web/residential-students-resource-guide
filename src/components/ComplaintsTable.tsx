import { useState } from 'react'
import { Send } from 'lucide-react'
import { useHostel } from '../context/HostelContext'
import { when } from '../lib/dates'
import type { Complaint, ComplaintStatus } from '../types'
import StatusBadge from './StatusBadge'
import { EmptyState, Panel, TableTools, matches, useSteps } from './ui'

const STATUSES: ComplaintStatus[] = ['Pending', 'In Progress', 'Resolved']

export default function ComplaintsTable({ run }: { run: (work: Promise<void>, done: string) => Promise<void> }) {
  const { user, complaints, save } = useHostel()
  const [filter, setFilter] = useState({ search: '', status: '' })
  const [drafts, setDrafts] = useState<Record<string, string>>({})
  const canAnswer = user?.role !== 'Student'
  const rows = complaints.filter((item) => (!filter.status || item.status === filter.status) && matches(filter.search, item.title, item.student, item.id, item.category, item.room))
  const { visible, more } = useSteps(rows)
  const update = (item: Complaint, status: ComplaintStatus) => run(save('complaints', { ...item, status, reply: (drafts[item.id] ?? item.reply).trim() }), 'Complaint saved.')

  return (
    <Panel title="Complaint inbox" action={<TableTools statuses={STATUSES} filter={filter} setFilter={setFilter} />}>
      <div className="table-scroll">
        <table>
          <thead><tr><th>COMPLAINT</th><th>STUDENT</th><th>SUBMITTED</th><th>STATUS</th>{canAnswer && <th>ANSWER</th>}</tr></thead>
          <tbody>
            {visible.map((item) => (
              <tr key={item.id}>
                <td>
                  <div className="table-primary">{item.title}</div>
                  <div className="table-secondary">{item.id} · {item.category}</div>
                  <div className="table-secondary">{item.description}</div>
                  {item.attachment && <img className="complaint-attachment" src={item.attachment} alt={`Photo for ${item.title}`} />}
                  {item.reply && <div className="table-reply">Warden: {item.reply}</div>}
                </td>
                <td><div className="table-primary">{item.student}</div><div className="table-secondary">{item.hostel} · <span className="nowrap">{item.room}</span></div></td>
                <td className="nowrap">{when(item.createdAt)}</td>
                <td><StatusBadge>{item.status}</StatusBadge></td>
                {canAnswer && (
                  <td>
                    <div className="action-cell">
                      <select aria-label={`Status of ${item.id}`} value={item.status} onChange={(event) => { void update(item, event.target.value as ComplaintStatus) }}>
                        {STATUSES.map((status) => <option key={status}>{status}</option>)}
                      </select>
                      <input aria-label={`Reply to ${item.id}`} placeholder="Add a reply" maxLength={500} value={drafts[item.id] ?? item.reply} onChange={(event) => setDrafts({ ...drafts, [item.id]: event.target.value })} />
                      <button className="small-icon-button" aria-label={`Save reply to ${item.id}`} onClick={() => { void update(item, item.status) }}><Send size={14} /></button>
                    </div>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
        {rows.length === 0 && <EmptyState text="No complaints here." />}
      </div>
      {more}
    </Panel>
  )
}
