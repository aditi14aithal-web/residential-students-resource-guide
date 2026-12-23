import { useState } from 'react'
import { useHostel } from '../context/HostelContext'
import { shortDay } from '../lib/dates'
import type { LaundryStatus } from '../types'
import StatusBadge from './StatusBadge'
import { EmptyState, Panel, TableTools, matches, useSteps } from './ui'

const STATUSES: LaundryStatus[] = ['Requested', 'Collected', 'Processing', 'Delivered']

export default function LaundryTable({ run }: { run: (work: Promise<void>, done: string) => Promise<void> }) {
  const { user, laundry, save } = useHostel()
  const [filter, setFilter] = useState({ search: '', status: '' })
  const canUpdate = user?.role !== 'Student'
  const rows = laundry.filter((item) => (!filter.status || item.status === filter.status) && matches(filter.search, item.student, item.type, item.id, item.room))
  const { visible, more } = useSteps(rows)

  return (
    <Panel title="Pickup and delivery history" action={<TableTools statuses={STATUSES} filter={filter} setFilter={setFilter} />}>
      <div className="table-scroll">
        <table>
          <thead><tr><th>REQUEST</th><th>RESIDENT</th><th>ITEMS</th><th>PICKUP</th><th>STATUS</th>{canUpdate && <th>NEXT STEP</th>}</tr></thead>
          <tbody>
            {visible.map((item) => {
              // The status can only move forward. The Java class has the same rule.
              const next = STATUSES.slice(STATUSES.indexOf(item.status))
              return (
                <tr key={item.id}>
                  <td><div className="table-primary">{item.id}</div><div className="table-secondary">{item.type}</div></td>
                  <td><div className="table-primary">{item.student}</div><div className="table-secondary">{item.room}</div></td>
                  <td>{item.quantity} pieces</td>
                  <td>{shortDay(item.collection)}</td>
                  <td><StatusBadge>{item.status}</StatusBadge></td>
                  {canUpdate && (
                    <td>
                      {next.length > 1 ? (
                        <select className="inline-select" aria-label={`Status of ${item.id}`} value={item.status} onChange={(event) => { void run(save('laundry', { ...item, status: event.target.value as LaundryStatus }), 'Laundry status saved.') }}>
                          {next.map((status) => <option key={status}>{status}</option>)}
                        </select>
                      ) : <span className="table-secondary">Complete</span>}
                    </td>
                  )}
                </tr>
              )
            })}
          </tbody>
        </table>
        {rows.length === 0 && <EmptyState text="No laundry requests here." />}
      </div>
      {more}
    </Panel>
  )
}
