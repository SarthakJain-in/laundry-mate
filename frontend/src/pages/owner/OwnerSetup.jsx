import { Link, Navigate } from 'react-router'
import { api } from '../../api.js'
import AuthShell from '../../components/AuthShell.jsx'
import { Field, Loading, MobileField, Notice, PasswordField } from '../../components/ui.jsx'
import { useAuth } from '../../context/AuthContext.jsx'
import { useForm } from '../../hooks.js'

/** Creates the only owner account. Once one exists, this page sends people to the login. */
export default function OwnerSetup() {
  const { owner, setOwner, setUser, needsSetup, setNeedsSetup } = useAuth()
  const form = useForm(async (values) => {
    const result = await api.post('/owner/setup', values)
    setUser(null)
    setOwner(result.owner)
    setNeedsSetup(false)
  })
  if (owner === undefined) return <main><Loading /></main>
  if (owner) return <Navigate to="/owner" replace />
  if (!needsSetup) return <Navigate to="/login" replace />
  return (
    <AuthShell busy={form.busy}>
      <form onSubmit={form.onSubmit}>
        <h1>Set up your laundry</h1>
        <p className="muted">This creates the owner account. It can be done only once.</p>
        <Field label="Owner name" name="ownerName" maxLength={100} required />
        <Field label="Laundry name" name="laundryName" maxLength={150} required />
        <MobileField />
        <PasswordField autoComplete="new-password" minLength={6} hint="At least 6 characters" />
        <Notice>{form.error}</Notice>
        <button disabled={form.busy}>Create account</button>
        <p><Link to="/login">Back to login</Link></p>
      </form>
    </AuthShell>
  )
}
