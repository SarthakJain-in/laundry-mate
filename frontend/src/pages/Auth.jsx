import { Link, NavLink, useLocation } from 'react-router'
import { api } from '../api.js'
import AuthShell from '../components/AuthShell.jsx'
import { Field, MobileField, Notice, PasswordField } from '../components/ui.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import { useForm } from '../hooks.js'

function Tabs() {
  const { state } = useLocation()
  return (
    <div className="segmented">
      <NavLink to="/login" state={state} replace>Log in</NavLink>
      <NavLink to="/signup" state={state} replace>Create account</NavLink>
    </div>
  )
}

// The server says whether this is the owner or a customer; GuestLayout then opens their portal.
export function Login() {
  const { setUser, setOwner, needsSetup } = useAuth()
  const form = useForm(async (values) => {
    const { user = null, owner = null } = await api.post('/auth/login', values)
    setUser(user)
    setOwner(owner)
  })
  return (
    <AuthShell busy={form.busy} tabs={<Tabs />}>
      <form onSubmit={form.onSubmit}>
        <h1>Laundry day, sorted</h1>
        <MobileField />
        <PasswordField autoComplete="current-password" />
        <Notice>{form.error}</Notice>
        <button disabled={form.busy}>{form.busy ? 'Logging in…' : 'Log in'}</button>
        {needsSetup && <p>Laundry owner? <Link to="/owner/setup">Set up your account</Link></p>}
      </form>
    </AuthShell>
  )
}

export function Signup() {
  const { setUser } = useAuth()
  const form = useForm(async (values) => setUser((await api.post('/auth/signup', values)).user))
  return (
    <AuthShell busy={form.busy} tabs={<Tabs />}>
      <form onSubmit={form.onSubmit}>
        <h1>Get 20% off your first wash</h1>
        <Field label="Full name" name="name" autoComplete="name" maxLength={100} required />
        <MobileField />
        <Field label="Email (optional)" name="email" type="email" autoComplete="email" />
        <PasswordField autoComplete="new-password" minLength={6} hint="At least 6 characters" />
        <Notice>{form.error}</Notice>
        <button disabled={form.busy}>{form.busy ? 'Creating…' : 'Create account'}</button>
      </form>
    </AuthShell>
  )
}
