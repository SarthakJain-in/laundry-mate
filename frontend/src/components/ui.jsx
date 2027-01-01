import { ArrowLeft, Eye, EyeOff } from 'lucide-react'
import { useId, useState } from 'react'
import { Link } from 'react-router'
import { statusIndex, STATUSES } from '../constants.js'

export function Page({ title, back, action, slim, children }) {
  return (
    <section className={`page ${slim ? 'slim' : ''}`}>
      <header className="page-header">
        {back && <Link to={back} className="icon-button" aria-label="Back"><ArrowLeft size={21} /></Link>}
        <h1>{title}</h1>
        {action}
      </header>
      {children}
    </section>
  )
}

export function Field({ label, as: Tag = 'input', hint, children, ...props }) {
  const id = useId()
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <Tag id={id} aria-describedby={hint && `${id}-hint`} {...props}>{children}</Tag>
      {hint && <small id={`${id}-hint`}>{hint}</small>}
    </div>
  )
}

export const MobileField = (props) => (
  <Field label="Mobile number" name="mobile" type="tel" inputMode="numeric" autoComplete="tel-national"
    pattern="[0-9]{10}" maxLength={10} title="10 digit mobile number" required {...props} />
)

export function PasswordField({ label = 'Password', hint, ...props }) {
  const id = useId()
  const [shown, setShown] = useState(false)
  const Icon = shown ? EyeOff : Eye
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <div className="with-button">
        <input id={id} name="password" type={shown ? 'text' : 'password'} aria-describedby={hint && `${id}-hint`} required {...props} />
        <button type="button" className="icon-button" onClick={() => setShown(!shown)} aria-label={shown ? 'Hide password' : 'Show password'}><Icon size={20} /></button>
      </div>
      {hint && <small id={`${id}-hint`}>{hint}</small>}
    </div>
  )
}

/** A group of large tiles where one can be picked. */
export function Choices({ legend, name, options, value, onChange }) {
  return (
    <fieldset className="choices">
      <legend>{legend}</legend>
      <div className="tiles">
        {options.map(({ value: v, label, hint, icon: Icon, disabled }) => (
          <label key={v} className="tile">
            <input type="radio" name={name} value={v} checked={value === v} disabled={disabled} onChange={() => onChange(v)} required />
            {Icon && <Icon size={22} />}
            <span>{label}{hint && <small>{hint}</small>}</span>
          </label>
        ))}
      </div>
    </fieldset>
  )
}

export function Notice({ type = 'error', children }) {
  if (!children) return null
  return <p className={`notice ${type}`} role={type === 'error' ? 'alert' : 'status'}>{children}</p>
}

/** Shows an error or loading text until data is ready. */
export function Loading({ error }) {
  return error ? <Notice>{error}</Notice> : <p className="muted" role="status">Loading…</p>
}

export const StatusBadge = ({ status }) => (
  <span className={`badge ${status === 'Delivered' ? 'done' : status === 'Pending' ? 'waiting' : ''}`}>{status}</span>
)

export function Progress({ status }) {
  const current = statusIndex(status)
  return (
    <span className="progress" role="img" aria-label={`Step ${current + 1} of ${STATUSES.length}: ${status}`}>
      {STATUSES.map((s, i) => <i key={s.value} className={i <= current ? 'on' : ''} />)}
    </span>
  )
}

export function Details({ rows }) {
  return (
    <dl className="details">
      {rows.filter(Boolean).map(([label, value]) => (
        <div key={label}><dt>{label}</dt><dd>{value}</dd></div>
      ))}
    </dl>
  )
}
