import { statusIndex, STATUSES } from '../constants.js'

export default function StatusTrack({ status }) {
  const current = statusIndex(status)
  return (
    <ol className="track">
      {STATUSES.map(({ value, icon: Icon, text }, i) => (
        <li key={value} className={`${i <= current ? 'on' : ''} ${i === current ? 'now' : ''}`} aria-current={i === current ? 'step' : undefined}>
          <span className="dot"><Icon size={21} /></span>
          <div>{value}{i === current && <small>{text}</small>}</div>
        </li>
      ))}
    </ol>
  )
}
