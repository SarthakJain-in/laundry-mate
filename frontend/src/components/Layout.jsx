import { House, Package, UserRound, Wallet } from 'lucide-react'
import { useEffect } from 'react'
import { Link, Navigate, NavLink, Outlet, useLocation } from 'react-router'
import { useAuth } from '../context/AuthContext.jsx'
import { Logo } from './Art.jsx'
import Chatbot from './Chatbot.jsx'
import { Loading } from './ui.jsx'

const LINKS = [
  ['/home', 'Home', House],
  ['/orders', 'Orders', Package],
  ['/wallet', 'Wallet', Wallet],
  ['/account', 'Account', UserRound],
]

export const Brand = ({ to }) => <Link to={to} className="brand"><Logo /> Laundry Mate</Link>

export const NavLinks = ({ links }) => (
  <nav aria-label="Main">
    {links.map(([to, label, Icon, end]) => (
      <NavLink key={to} to={to} end={end}><Icon size={20} />{label}</NavLink>
    ))}
  </nav>
)

/** New screens start at the top. */
export function useScrollTop() {
  const { pathname, search } = useLocation()
  useEffect(() => { window.scrollTo(0, 0) }, [pathname, search])
}

/** Signed-in customer area: navigation, page, and chat assistant. */
export function CustomerLayout() {
  const { user, owner } = useAuth()
  const location = useLocation()
  useScrollTop()
  if (user === undefined) return <main><Loading /></main>
  if (owner) return <Navigate to="/owner" replace />
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />
  return (
    <>
      <div className="topbar">
        <Brand to="/home" />
        <NavLinks links={LINKS} />
      </div>
      <main><Outlet /></main>
      {/* The booking screens have their own bar at the bottom. */}
      {!location.pathname.startsWith('/book') && <Chatbot />}
    </>
  )
}

/** Login and signup pages; anyone signed in is sent to their own portal. */
export function GuestLayout() {
  const { user, owner } = useAuth()
  const location = useLocation()
  if (user === undefined) return <main><Loading /></main>
  if (owner) return <Navigate to="/owner" replace />
  if (user) return <Navigate to={location.state?.from ?? '/home'} replace />
  return <Outlet />
}
