import { Link } from 'react-router'
import { ServiceArt } from '../../components/Art.jsx'
import { Loading, Notice, Page } from '../../components/ui.jsx'
import { STATUSES } from '../../constants.js'
import { useAuth } from '../../context/AuthContext.jsx'
import { rupees } from '../../format.js'
import { useFetch } from '../../hooks.js'
import { OrderRow } from './OwnerOrders.jsx'
import { useStatusChange } from './useStatusChange.js'

export default function OwnerOverview() {
  const { owner } = useAuth()
  const stats = useFetch('/owner/stats')
  const due = useFetch('/owner/orders?due=1')
  const change = useStatusChange(() => { stats.reload(); due.reload() })
  if (!stats.data) return <Page title={owner.laundryName}><Loading error={stats.error} /></Page>

  const { totalOrders, totalRevenue, byStatus, pickupsDue } = stats.data
  return (
    <Page title={owner.laundryName}>
      <dl className="kpis">
        <div className="kpi tint-gold"><dt>Order value</dt><dd>{rupees(totalRevenue)}</dd></div>
        <div className="kpi tint-mint"><dt>All orders</dt><dd>{totalOrders}</dd></div>
        <div className="kpi tint-blush"><dt>Pickups due</dt><dd>{pickupsDue}</dd></div>
      </dl>

      <h2>Where orders are now</h2>
      <div className="pipeline">
        {STATUSES.map(({ value, icon: Icon }) => (
          <Link key={value} to={`/owner/orders?status=${encodeURIComponent(value)}`}><Icon size={24} /><b>{byStatus[value]}</b>{value}</Link>
        ))}
      </div>

      <div className="section-head"><h2>Pickups due</h2><Link to="/owner/orders">All orders</Link></div>
      <Notice>{change.error}</Notice>
      {!due.data ? <Loading error={due.error} /> : due.data.total === 0 ? (
        <div className="empty"><ServiceArt /><h3>No pickups waiting today</h3></div>
      ) : (
        <div className="list">{due.data.orders.map((o) => <OrderRow key={o._id} order={o} change={change} />)}</div>
      )}
    </Page>
  )
}
