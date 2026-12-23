import { useState } from 'react'
import { Check, X } from 'lucide-react'
import { useHostel } from '../context/HostelContext'
import { shortDay } from '../lib/dates'
import type { LeaveRequest, LeaveStatus } from '../types'
import StatusBadge from './StatusBadge'
import { EmptyState, Panel, TableTools, matches, useSteps } from './ui'

const STATUSES: LeaveStatus[] = ['Pending', 'Approved', 'Rejected']

export default function LeavesTable({ run }: { run: (work: Promise<void>, done: string) => Promise<void> }) {
  const { user, leaves, save } = useHostel()
  const [filter, setFilter] = useState({ search: '', status: '' })
  const [drafts, setDrafts] = useState<Record<string, string>>({})
  const canReview = user?.role !== 'Student'
  const rows = leaves.filter((item) => (!filter.status || item.status === filter.status) && matches(filter.search, item.student, item.destination, item.id, item.room))
  const { visible, more } = useSteps(rows)
  const decide = (item: LeaveRequest, status: LeaveStatus) => run(save('leaves', { ...item, status, remarks: (drafts[item.id] ?? item.remarks).trim() }), `Leave request ${status.toLowerCase()}.`)

  return (
    <Panel title="Leave applications" action={<TableTools statuses={STATUSES} filter={filter} setFilter={setFilter} />}>
      <div className="table-scroll">
        <table>
          <thead><tr><th>RESIDENT</th><th>DESTINATION</th><th>DATES</th><th>STATUS</th>{canReview && <th>REVIEW</th>}</tr></thead>
          <tbody>
            {visible.map((item) => (
              <tr key={item.id}>
                <td><div className="table-primary">{item.student}</div><div className="table-secondary">{item.id} · {item.room}</div></td>
                <td><div className="table-primary">{item.destination}</div><div className="table-secondary">{item.reason}</div></td>
                <td className="nowrap">{shortDay(item.start)} – {shortDay(item.end)}</td>
                <td><StatusBadge>{item.status}</StatusBadge>{item.remarks && <div className="table-reply">{item.remarks}</div>}</td>
                {canReview && (
                  <td>
                    <div className="action-cell">
                      <input aria-label={`Remarks for ${item.id}`} placeholder="Add remarks" maxLength={500} value={drafts[item.id] ?? item.remarks} onChange={(event) => setDrafts({ ...drafts, [item.id]: event.target.value })} />
                      <button className="small-action" onClick={() => { void decide(item, 'Approved') }}><Check size={14} /> Approve</button>
                      <button className="small-icon-button reject-btn" aria-label={`Reject ${item.id}`} onClick={() => { void decide(item, 'Rejected') }}><X size={15} /></button>
                    </div>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
        {rows.length === 0 && <EmptyState text="No leave applications here." />}
      </div>
      {more}
    </Panel>
  )
}
