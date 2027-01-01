import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { api } from '../api.js'

const AuthContext = createContext(null)
export const useAuth = () => useContext(AuthContext)

export function AuthProvider({ children }) {
  // undefined = still checking, null = signed out
  const [user, setUser] = useState(undefined)
  const [owner, setOwner] = useState(undefined)
  const [needsSetup, setNeedsSetup] = useState(false)

  useEffect(() => {
    const onSignedOut = () => { setUser(null); setOwner(null) }
    api.get('/auth/me').then(
      (d) => { setUser(d.user); setOwner(d.owner); setNeedsSetup(d.needsSetup) },
      onSignedOut,
    )
    window.addEventListener('signed-out', onSignedOut)
    return () => window.removeEventListener('signed-out', onSignedOut)
  }, [])

  const value = useMemo(
    () => ({ user, setUser, owner, setOwner, needsSetup, setNeedsSetup }),
    [user, owner, needsSetup],
  )
  return <AuthContext value={value}>{children}</AuthContext>
}
