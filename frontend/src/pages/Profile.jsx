import { useLocation, useNavigate } from 'react-router'
import { api } from '../api.js'
import { Field, MobileField, Notice, Page, PasswordField } from '../components/ui.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import { useForm } from '../hooks.js'
import { toast } from '../toast.js'

export function EditProfile() {
  const { user, setUser } = useAuth()
  const navigate = useNavigate()
  const { state } = useLocation()
  const form = useForm(async (values) => {
    setUser((await api.put('/profile', values)).user)
    toast('Profile saved')
    navigate('/account')
  })
  return (
    <Page slim title="Edit profile" back="/account">
      <form className="card" onSubmit={form.onSubmit}>
        <Field label="Full name" name="name" defaultValue={user.name} autoComplete="name" maxLength={100} required />
        <MobileField defaultValue={user.mobile} />
        <Field label="Email" name="email" type="email" defaultValue={user.email} autoComplete="email" required />
        <Field label="Address" as="textarea" name="address" rows={3} defaultValue={state?.area ?? user.address} maxLength={500} required />
        <Notice>{form.error}</Notice>
        <button disabled={form.busy}>Save changes</button>
      </form>
    </Page>
  )
}

export function ChangePassword() {
  const navigate = useNavigate()
  const form = useForm(async ({ confirmPassword, ...values }) => {
    if (values.newPassword !== confirmPassword) throw new Error('New passwords do not match.')
    toast((await api.put('/profile/password', values)).message)
    navigate('/account')
  })
  return (
    <Page slim title="Change password" back="/account">
      <form className="card" onSubmit={form.onSubmit}>
        <PasswordField label="Current password" name="currentPassword" autoComplete="current-password" />
        <PasswordField label="New password" name="newPassword" autoComplete="new-password" minLength={6} hint="At least 6 characters" />
        <PasswordField label="Confirm new password" name="confirmPassword" autoComplete="new-password" />
        <Notice>{form.error}</Notice>
        <button disabled={form.busy}>Update password</button>
      </form>
    </Page>
  )
}

export function DeleteAccount() {
  const { setUser } = useAuth()
  const form = useForm(async (values) => {
    await api.delete('/profile', values)
    setUser(null)
  })
  return (
    <Page slim title="Delete account" back="/account">
      <form className="card" onSubmit={form.onSubmit}>
        <p>This is permanent. Your profile, orders and wallet balance will be removed.</p>
        <PasswordField label="Enter your password to confirm" autoComplete="current-password" />
        <Notice>{form.error}</Notice>
        <button className="danger" disabled={form.busy}>Delete my account</button>
      </form>
    </Page>
  )
}
