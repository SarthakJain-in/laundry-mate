import { useState } from 'react'
import { LaundryScene } from './Art.jsx'
import { Brand } from './Layout.jsx'

/** Split screen with the washing machine, which reacts to whichever field is in use. */
export default function AuthShell({ busy, tabs, children }) {
  const [mood, setMood] = useState('idle')
  const react = ({ target }) =>
    setMood(target.tagName !== 'INPUT' ? 'idle' : target.type === 'password' ? 'hide' : 'look')
  return (
    <main className="auth" style={{ maxWidth: 'none', padding: 0 }}>
      <div className="auth-art">
        <Brand to="/" />
        <LaundryScene mood={busy ? 'busy' : mood} />
      </div>
      <div className="auth-form" onFocus={react} onBlur={() => setMood('idle')}>
        {tabs}
        {children}
      </div>
    </main>
  )
}
