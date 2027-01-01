import { Bell, ChevronRight, CircleHelp, Info, KeyRound, Languages, LogOut, Mail, MapPin, Moon, ShieldCheck, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router'
import { api } from '../api.js'
import { Choices, Notice, Page } from '../components/ui.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import { initials } from '../format.js'
import { useAction } from '../hooks.js'
import { applyTheme, load, save } from '../storage.js'

const Row = ({ to, icon: Icon, children, ...props }) => (
  <Link className="menu-row" to={to} {...props}>{Icon && <Icon size={21} />}{children}<ChevronRight size={19} /></Link>
)

const Toggle = ({ label, icon: Icon, checked, onChange }) => (
  <label className="menu-row">{Icon && <Icon size={21} />}{label}
    <input type="checkbox" role="switch" className="switch" checked={checked} onChange={(e) => onChange(e.target.checked)} />
  </label>
)

export function Account() {
  const { user, setUser } = useAuth()
  const [dark, setDark] = useState(load('theme', 'light') === 'dark')
  const logout = useAction(async () => {
    await api.post('/auth/logout')
    setUser(null)
  })
  function changeTheme(on) {
    const theme = on ? 'dark' : 'light'
    setDark(on)
    save('theme', theme)
    applyTheme(theme)
  }
  return (
    <Page title="Account" action={<button type="button" className="secondary small" disabled={logout.busy} onClick={logout.run}><LogOut size={18} /> Log out</button>}>
      <Notice>{logout.error}</Notice>
      <div className="card identity">
        <span className="avatar big" aria-hidden="true">{initials(user.name)}</span>
        <div>
          <h2>{user.name}</h2>
          <p className="muted">{user.mobile}{user.email && `, ${user.email}`}</p>
          <p className="muted">{user.address || 'No address yet. Add one so we know where to collect from.'}</p>
        </div>
        <Link className="button" to="/account/edit">{user.address ? 'Edit profile' : 'Add address'}</Link>
      </div>
      <div className="menus">
        <div className="card menu">
          <h2>Preferences</h2>
          <Toggle label="Dark mode" icon={Moon} checked={dark} onChange={changeTheme} />
          <Row to="/account/notifications" icon={Bell}>Notifications</Row>
          <Row to="/account/language" icon={Languages}>Language</Row>
          <Row to="/account/location" icon={MapPin}>Choose your area</Row>
        </div>
        <div className="card menu">
          <h2>Help</h2>
          <Row to="/help" icon={CircleHelp}>Common questions</Row>
          <Row to="/contact" icon={Mail}>Contact us</Row>
          <Row to="/about" icon={Info}>About us</Row>
        </div>
        <div className="card menu">
          <h2>Security</h2>
          <Row to="/account/password" icon={KeyRound}>Change password</Row>
          <Row to="/privacy" icon={ShieldCheck}>Privacy policy</Row>
          <Row to="/account/delete" icon={Trash2}>Delete account</Row>
        </div>
      </div>
    </Page>
  )
}

const NOTIFICATIONS = [
  ['order', 'Order updates'],
  ['pickup', 'Pickup and delivery alerts'],
  ['offers', 'Offers and discounts'],
  ['email', 'Email notifications'],
  ['sms', 'SMS notifications'],
]

export function Notifications() {
  const [values, setValues] = useState(() => Object.fromEntries(NOTIFICATIONS.map(([id]) => [id, load(`notify-${id}`, 'off')])))
  return (
    <Page slim title="Notifications" back="/account">
      <div className="card menu">
        {NOTIFICATIONS.map(([id, label]) => (
          <Toggle key={id} label={label} checked={values[id] === 'on'} onChange={(on) => {
            const value = on ? 'on' : 'off'
            save(`notify-${id}`, value)
            setValues({ ...values, [id]: value })
          }} />
        ))}
      </div>
      <p className="muted">Your choices are saved on this device. Sending notifications is not available yet.</p>
    </Page>
  )
}

export function Language() {
  const [language, setLanguage] = useState(load('language', 'English'))
  return (
    <Page slim title="Language" back="/account">
      <div className="card">
        <Choices legend="Preferred language" name="language" value={language}
          onChange={(value) => { setLanguage(value); save('language', value) }}
          options={[{ value: 'English', label: 'English' }, { value: 'Hindi', label: 'हिन्दी' }, { value: 'Marathi', label: 'मराठी' }]} />
        <p className="muted">Your choice is saved on this device. The app is only in English for now.</p>
      </div>
    </Page>
  )
}

export const Location = () => (
  <Page slim title="Choose your area" back="/account">
    <div className="card menu">
      {['Gandhi Square', 'Ambedkar Square', 'Shivaji Ward', 'Moudha Road, Parsoda'].map((area) => (
        <Row key={area} to="/account/edit" state={{ area }} icon={MapPin}>{area}</Row>
      ))}
    </div>
    <p className="muted">Pick an area to start your address, then add your house and street.</p>
  </Page>
)
