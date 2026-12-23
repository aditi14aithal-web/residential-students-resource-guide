import { useEffect, useState, type FormEvent } from 'react'
import { ArrowRight, Eye, EyeOff, KeyRound, Shield, Sparkles } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useHostel } from '../context/HostelContext'
import type { Role } from '../types'

const accounts: Record<Role, string> = { Student: 'student@bmsce.ac.in', Warden: 'warden@bmsce.ac.in', Admin: 'admin@bmsce.ac.in' }

export default function LoginPage() {
  const [role, setRole] = useState<Role>('Student')
  const [email, setEmail] = useState(accounts.Student)
  const [password, setPassword] = useState('')
  const [visible, setVisible] = useState(false)
  const [error, setError] = useState('')
  const [showReset, setShowReset] = useState(false)
  const { login, user } = useHostel()
  const navigate = useNavigate()
  useEffect(() => {
    if (user) navigate(`/${user.role.toLowerCase()}`, { replace: true })
  }, [user, navigate])

  const selectRole = (next: Role) => { setRole(next); setEmail(accounts[next]); setError('') }
  const submit = (event: FormEvent) => {
    event.preventDefault()
    try { login(email.trim(), role); navigate(`/${role.toLowerCase()}`) } catch (reason) { setError(reason instanceof Error ? reason.message : 'Unable to sign in.') }
  }

  return (
    <div className="login-page">
      <section className="login-story">
        <div className="login-brand"><span className="brand-mark"><Shield size={20} fill="currentColor" /></span><strong>BMSCE</strong></div>
        <div className="story-content">
          <span className="eyebrow"><Sparkles size={14} /> A better kind of campus living</span>
          <h1>Everything hostel life needs.<br /><em>All in one place.</em></h1>
          <p>From the everyday essentials to the little things that make a place feel like home.</p>
          <div className="story-stats"><div><strong>2,400+</strong><span>happy residents</span></div><div><strong>98%</strong><span>requests resolved</span></div><div><strong>12</strong><span>campus residences</span></div></div>
        </div>
        <div className="story-bottom"><span>MADE FOR LIFE ON CAMPUS</span><span>01 — 03</span></div>
        <div className="story-orb orb-one" /><div className="story-orb orb-two" />
      </section>
      <section className="login-form-side">
        <div className="login-card">
          <div className="mobile-login-brand"><span className="brand-mark"><Shield size={20} fill="currentColor" /></span><strong>BMSCE</strong></div>
          <div className="form-heading"><span className="eyebrow">WELCOME BACK</span><h2>Sign in to BMSCE Residence</h2><p>Bangalore campus residence, right where you left it.</p></div>
          <div className="role-picker" aria-label="Choose account type">{(['Student', 'Warden', 'Admin'] as Role[]).map((item) => <button key={item} type="button" className={role === item ? 'role-selected' : ''} onClick={() => selectRole(item)}>{item}</button>)}</div>
          <form onSubmit={submit}>
            <label htmlFor="email">Email address or student ID</label>
            <div className="input-wrap"><span className="input-prefix"><KeyRound size={17} /></span><input id="email" type="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@university.edu" required /></div>
            <div className="label-row"><label htmlFor="password">Password</label><button type="button" className="text-button" onClick={() => setShowReset(true)}>Forgot password?</button></div>
            <div className="input-wrap"><span className="input-prefix"><Shield size={17} /></span><input id="password" type={visible ? 'text' : 'password'} value={password} onChange={(event) => setPassword(event.target.value)} placeholder="Enter your password" required minLength={4} /><button type="button" className="password-toggle" onClick={() => setVisible(!visible)} aria-label={visible ? 'Hide password' : 'Show password'}>{visible ? <EyeOff size={17} /> : <Eye size={17} />}</button></div>
            {error && <div className="error-message">{error}</div>}
            <button type="submit" className="primary-btn login-submit">Sign in <ArrowRight size={17} /></button>
          </form>
          <div className="demo-box"><div className="demo-box-icon"><Sparkles size={16} /></div><div><strong>Demo access</strong><p>Choose your role above. Any password works.</p><span>{email}</span></div><button type="button" title="Use this account" onClick={() => { setPassword('haven-demo'); setError('') }}><ArrowRight size={16} /></button></div>
          <div className="secure-note"><Shield size={13} /> Secure access for your campus community</div>
        </div>
        <div className="login-legal">© 2026 Haven Residence <span>Privacy</span><span>Support</span></div>
      </section>
      {showReset && <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setShowReset(false) }}><div className="modal-card"><div className="modal-head"><div><span className="eyebrow">ACCOUNT SUPPORT</span><h3>Reset your password</h3></div><button className="icon-btn" onClick={() => setShowReset(false)}>×</button></div><p className="muted">Password reset is available through your campus administrator in this demo.</p><button className="primary-btn" onClick={() => setShowReset(false)}>Got it</button></div></div>}
    </div>
  )
}
