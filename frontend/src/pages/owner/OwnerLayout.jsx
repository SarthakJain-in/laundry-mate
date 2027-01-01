import { LayoutDashboard, LogOut, Package } from 'lucide-react'
import { Navigate, Outlet } from 'react-router'
import { api } from '../../api.js'
import { Brand, NavLinks, useScrollTop } from '../../components/Layout.jsx'
import { Loading, Notice } from '../../components/ui.jsx'
import { useAuth } from '../../context/AuthContext.jsx'
import { useAction } from '../../hooks.js'

const LINKS = [
  ['/owner', 'Overview', LayoutDashboard, true],
  ['/owner/orders', 'Orders', Package],
]

export default function OwnerLayout() {
  const { owner, setOwner } = useAuth()
  useScrollTop()
  const logout = useAction(async () => {
    await api.post('/auth/logout')
    setOwner(null)
  })
  if (owner === undefined) return <main><Loading /></main>
  if (!owner) return <Navigate to="/login" replace />
  return (
    <div className="admin">
      <aside className="side">
        <Brand to="/owner" />
        <NavLinks links={LINKS} />
        <div className="side-foot">
          <div><strong>{owner.laundryName}</strong><small>{owner.ownerName}</small></div>
          <button type="button" className="small" disabled={logout.busy} onClick={logout.run}><LogOut size={18} /> Log out</button>
        </div>
      </aside>
      <main><Notice>{logout.error}</Notice><Outlet /></main>
    </div>
  )
}
