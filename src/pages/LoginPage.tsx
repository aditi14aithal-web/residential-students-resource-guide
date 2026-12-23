import { useState, type FormEvent } from 'react'
import { ArrowRight, Eye, EyeOff, KeyRound, Mail, Shield, Sparkles } from 'lucide-react'
import { Navigate } from 'react-router-dom'
import { useHostel } from '../context/HostelContext'
import type { Role } from '../types'

const ACCOUNTS: Record<Role, string> = { Student: 'student@bmsce.ac.in', Warden: 'warden@bmsce.ac.in', Admin: 'admin@bmsce.ac.in' }

export default function LoginPage() {
  const { login, user, summary, kind } = useHostel()
  const [role, setRole] = useState<Role>('Student')
  const [email, setEmail] = useState(ACCOUNTS.Student)
  const [password, setPassword] = useState('')
  const [visible, setVisible] = useState(false)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  if (user) return <Navigate to={`/${user.role.toLowerCase()}`} replace />

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    if (busy) return
    setBusy(true)
    setError('')
    try {
      await login(email, role)
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'The sign-in did not work.')
      setBusy(false)
    }
  }

  return (
    <div className="login-page">
      <section className="login-story">
        <div className="login-brand"><span className="brand-mark"><Shield size={20} fill="currentColor" /></span><strong>BMSCE Residence</strong></div>
        <div className="story-content">
          <h1>Everything hostel life needs.<br /><em>All in one place.</em></h1>
          <p>Complaints, leave, laundry, food and news for the students of the BMSCE hostels.</p>
          {summary && (
            <div className="story-stats">
              <div><strong>{summary.students}</strong><span>students in the demo</span></div>
              <div><strong>{summary.hostels}</strong><span>hostels</span></div>
              <div><strong>{summary.closedPercent}%</strong><span>requests complete</span></div>
            </div>
          )}
        </div>
        <div className="story-bottom"><span>Residential Students Resource Guide</span></div>
        <div className="story-orb orb-one" /><div className="story-orb orb-two" />
      </section>
      <section className="login-form-side">
        <div className="login-card">
          <div className="mobile-login-brand"><span className="brand-mark"><Shield size={20} fill="currentColor" /></span><strong>BMSCE Residence</strong></div>
          <div className="form-heading"><h2>Sign in</h2><p>Select your role to start.</p></div>
          <div className="role-picker" role="group" aria-label="Account type">
            {(['Student', 'Warden', 'Admin'] as Role[]).map((item) => (
              <button key={item} type="button" aria-pressed={role === item} className={role === item ? 'role-selected' : ''} onClick={() => { setRole(item); setEmail(ACCOUNTS[item]); setError('') }}>{item}</button>
            ))}
          </div>
          <form onSubmit={submit}>
            <label htmlFor="email">Email address</label>
            <div className="input-wrap"><span className="input-prefix"><Mail size={17} /></span><input id="email" type="email" autoComplete="username" value={email} onChange={(event) => setEmail(event.target.value)} required /></div>
            <div className="label-row"><label htmlFor="password">Password</label></div>
            <div className="input-wrap"><span className="input-prefix"><KeyRound size={17} /></span><input id="password" type={visible ? 'text' : 'password'} autoComplete="off" value={password} onChange={(event) => setPassword(event.target.value)} placeholder="Any 4 characters" required minLength={4} /><button type="button" className="password-toggle" onClick={() => setVisible(!visible)} aria-label={visible ? 'Hide password' : 'Show password'}>{visible ? <EyeOff size={17} /> : <Eye size={17} />}</button></div>
            {error && <div className="error-message" role="alert">{error}</div>}
            <button type="submit" className="primary-btn login-submit" disabled={busy}>{busy ? 'Please wait…' : 'Sign in'} <ArrowRight size={17} /></button>
          </form>
          <div className="demo-box">
            <div className="demo-box-icon"><Sparkles size={16} /></div>
            <div><strong>This is a demo</strong><p>All people are invented. The password is not checked, so do not type a real one.</p></div>
          </div>
        </div>
        <div className="login-legal">{kind === 'server' ? 'Connected to the Java server' : 'Online demo: changes stay in this browser'}</div>
      </section>
    </div>
  )
}
