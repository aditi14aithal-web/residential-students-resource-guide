import { useCallback, useEffect, useRef, useState, type ElementType, type FormEvent, type ReactNode } from 'react'
import { Check, ChevronDown, CircleAlert, Search, Sparkles, X } from 'lucide-react'

export function PageTitle({ eyebrow, title, description, action }: { eyebrow: string; title: string; description: string; action?: ReactNode }) {
  return (
    <div className="page-title-row">
      <div>
        <div className="eyebrow">{eyebrow}</div>
        <h1>{title}</h1>
        <p>{description}</p>
      </div>
      {action}
    </div>
  )
}

export function Metric({ label, value, note, icon: Icon, tone }: { label: string; value: string | number; note: string; icon: ElementType; tone: 'blue' | 'green' | 'amber' | 'violet' }) {
  return (
    <div className="metric-card">
      <div className={`metric-icon tone-${tone}`}><Icon size={19} /></div>
      <div className="metric-label">{label}</div>
      <div className="metric-value">{value}</div>
      <div className="metric-note">{note}</div>
    </div>
  )
}

export function Panel({ title, action, children, className = '' }: { title: string; action?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section className={`panel ${className}`}>
      <div className="panel-heading"><h3>{title}</h3>{action}</div>
      {children}
    </section>
  )
}

export function Modal({ title, close, children }: { title: string; close: () => void; children: ReactNode }) {
  const card = useRef<HTMLElement>(null)
  const closeNow = useRef(close)
  closeNow.current = close

  useEffect(() => {
    const before = document.activeElement as HTMLElement | null
    card.current?.querySelector<HTMLElement>('input, select, textarea, button')?.focus()
    const onKey = (event: KeyboardEvent) => { if (event.key === 'Escape') closeNow.current() }
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('keydown', onKey)
      before?.focus()
    }
  }, [])

  return (
    <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) close() }}>
      <section className="modal-card" ref={card} role="dialog" aria-modal="true" aria-label={title}>
        <div className="modal-head">
          <div><span className="eyebrow">BMSCE RESIDENCE</span><h3>{title}</h3></div>
          <button type="button" className="icon-btn" onClick={close} aria-label="Close"><X size={19} /></button>
        </div>
        {children}
      </section>
    </div>
  )
}

export function Field({ label, children }: { label: string; children: ReactNode }) {
  return <label className="field"><span>{label}</span>{children}</label>
}

export function EmptyState({ text }: { text: string }) {
  return <div className="empty-state"><Sparkles size={20} /><span>{text}</span></div>
}

/** A form that shows the error of the storage and stays open when the save fails. */
export function RecordForm({ submitLabel, onSave, children }: { submitLabel: ReactNode; onSave: (value: (name: string) => string, data: FormData) => Promise<void>; children: ReactNode }) {
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (busy) return
    const data = new FormData(event.currentTarget)
    setBusy(true)
    setError('')
    try {
      await onSave((name) => String(data.get(name) ?? '').trim(), data)
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'The save did not work.')
    } finally {
      setBusy(false)
    }
  }
  return (
    <form className="form-grid" onSubmit={submit}>
      {children}
      {error && <div className="error-message" role="alert">{error}</div>}
      <button className="primary-btn form-submit" type="submit" disabled={busy}>{busy ? 'Please wait…' : submitLabel}</button>
    </form>
  )
}

/** Short message at the bottom of the page. `run` also shows the error when an operation fails. */
export function useToast() {
  const [message, setMessage] = useState<{ text: string; bad: boolean } | null>(null)
  const timer = useRef(0)
  const flash = useCallback((text: string, bad = false) => {
    window.clearTimeout(timer.current)
    setMessage({ text, bad })
    timer.current = window.setTimeout(() => setMessage(null), bad ? 5000 : 2800)
  }, [])
  useEffect(() => () => window.clearTimeout(timer.current), [])
  const run = useCallback(async (work: Promise<void>, done: string) => {
    try {
      await work
      flash(done)
    } catch (reason) {
      flash(reason instanceof Error ? reason.message : 'The save did not work.', true)
    }
  }, [flash])
  const toast = <div role="status">{message && <div className={`toast ${message.bad ? 'toast-bad' : ''}`}>{message.bad ? <CircleAlert size={16} /> : <Check size={16} />}{message.text}</div>}</div>
  return { flash, run, toast }
}

export interface TableFilter { search: string; status: string }

export function TableTools({ statuses, filter, setFilter }: { statuses: string[]; filter: TableFilter; setFilter: (next: TableFilter) => void }) {
  return (
    <div className="table-tools">
      <label className="table-search">
        <Search size={16} />
        <input aria-label="Search" placeholder="Search..." value={filter.search} onChange={(event) => setFilter({ ...filter, search: event.target.value })} />
      </label>
      <label className="select-wrap">
        <select aria-label="Status" value={filter.status} onChange={(event) => setFilter({ ...filter, status: event.target.value })}>
          <option value="">All status</option>
          {statuses.map((status) => <option key={status}>{status}</option>)}
        </select>
        <ChevronDown size={14} />
      </label>
    </div>
  )
}

export const matches = (search: string, ...texts: string[]) => texts.join(' ').toLowerCase().includes(search.trim().toLowerCase())

/** Shows a long list in steps. */
export function useSteps<T>(items: T[], step = 15) {
  const [count, setCount] = useState(step)
  const more = items.length > count && (
    <button type="button" className="show-more" onClick={() => setCount(count + step)}>
      Show more <span>{count} of {items.length}</span>
    </button>
  )
  return { visible: items.slice(0, count), more }
}

/** A short id that two people do not make at the same time. */
export const newId = (letter: string) => `${letter}-${Date.now().toString(36).slice(-5).toUpperCase()}${Math.random().toString(36).slice(2, 4).toUpperCase()}`

export const initials = (name: string) => name.split(' ').filter(Boolean).map((part) => part[0]).join('').slice(0, 2).toUpperCase()
