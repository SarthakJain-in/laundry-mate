import { Phone, Search } from 'lucide-react'
import { Link, useParams, useSearchParams } from 'react-router'
import { ServiceArt, serviceTint } from '../../components/Art.jsx'
import { Details, Loading, Notice, Page, StatusBadge } from '../../components/ui.jsx'
import { statusIndex, STATUSES } from '../../constants.js'
import { formatDay, initials, rupees } from '../../format.js'
import { useFetch } from '../../hooks.js'
import { OrderFacts } from '../Orders.jsx'
import { useStatusChange } from './useStatusChange.js'

export function OrderRow({ order: o, change }) {
  const next = STATUSES[statusIndex(o.status) + 1]?.value
  return (
    <article className="order-card">
      <span className={`art-tile tint-${serviceTint(o.serviceName)}`}><ServiceArt name={o.serviceName} /></span>
      <span className="grow">
        <Link to={`/owner/orders/${o._id}`}><strong>#{o.orderNumber} {o.user?.name ?? 'Deleted customer'}</strong></Link>
        <small>{o.serviceName}, {o.quantity} kg{o.deliveryPreference === 'Express Delivery' && ', express'}</small>
        <small>Pickup {formatDay(o.pickupDate)}, {o.pickupTime}</small>
      </span>
      <span className="end"><span className="amount">{rupees(o.totalAmount)}</span><StatusBadge status={o.status} /></span>
      {next && <button type="button" className="small quick" disabled={change.busy} onClick={() => change.run(o, next)}>Move to {next.toLowerCase()}</button>}
    </article>
  )
}

// Filters live in the address, so Back and refresh keep them.
export function OwnerOrders() {
  const [params, setParams] = useSearchParams()
  const status = params.get('status') ?? ''
  const search = params.get('search') ?? ''
  const page = Number(params.get('page')) || 1
  const show = (values) => setParams(Object.entries(values).filter(([, v]) => v))

  const stats = useFetch('/owner/stats')
  const { data, error, reload } = useFetch(`/owner/orders?${new URLSearchParams({ status, search, page })}`)
  const change = useStatusChange(() => { stats.reload(); reload() })

  return (
    <Page title="Orders" action={(
      <form key={search} className="search" role="search" onSubmit={(e) => {
        e.preventDefault()
        show({ search: new FormData(e.currentTarget).get('search').trim() })
      }}>
        <Search size={20} />
        <input type="search" name="search" inputMode="numeric" defaultValue={search} placeholder="Order number" aria-label="Order number" />
      </form>
    )}>
      <div className="tabs">
        {['', ...STATUSES.map((s) => s.value)].map((s) => (
          <button type="button" key={s} className={`chip ${s === status && !search ? 'active' : ''}`} aria-pressed={s === status && !search} onClick={() => show({ status: s })}>
            {s || 'All'} {stats.data && (s ? stats.data.byStatus[s] : stats.data.totalOrders)}
          </button>
        ))}
      </div>
      <Notice>{change.error}</Notice>
      {!data ? <Loading error={error} /> : data.orders.length === 0 ? (
        <div className="empty">
          <ServiceArt /><h2>No orders here</h2>
          {(search || status) && <button type="button" className="secondary" onClick={() => show({})}>Show all orders</button>}
        </div>
      ) : (
        <div className="list">{data.orders.map((o) => <OrderRow key={o._id} order={o} change={change} />)}</div>
      )}
      {data?.pages > 1 && (
        <div className="pager">
          <button type="button" className="secondary" disabled={page <= 1} onClick={() => show({ status, search, page: page - 1 })}>Previous</button>
          <span>Page {page} of {data.pages}</span>
          <button type="button" className="secondary" disabled={page >= data.pages} onClick={() => show({ status, search, page: page + 1 })}>Next</button>
        </div>
      )}
    </Page>
  )
}

export function OwnerOrder() {
  const { id } = useParams()
  const { data, error, reload } = useFetch(`/owner/orders/${encodeURIComponent(id)}`)
  const change = useStatusChange(reload)
  const o = data?.order
  if (!o) return <Page title="Order" back="/owner/orders"><Loading error={error} /></Page>
  return (
    <Page title={`Order #${o.orderNumber}`} back="/owner/orders" action={<StatusBadge status={o.status} />}>
      <div className="split">
        <div className="card">
          <h2>Update status</h2>
          <Notice>{change.error}</Notice>
          <div className="set-status">
            {STATUSES.map(({ value, icon: Icon }) => (
              <button type="button" key={value} className={value === o.status ? 'active' : ''} aria-pressed={value === o.status}
                disabled={change.busy || value === o.status} onClick={() => change.run(o, value)}><Icon size={21} />{value}</button>
            ))}
          </div>
        </div>
        <div className="page">
          <div className="card">
            {o.user ? (
              <>
                <div className="identity">
                  <span className="avatar" aria-hidden="true">{initials(o.user.name)}</span>
                  <h2>{o.user.name}</h2>
                </div>
                <Details rows={[['Address', o.user.address || 'Not added'], ['Mobile', o.user.mobile]]} />
                <a className="button secondary" href={`tel:${o.user.mobile}`}><Phone size={18} /> Call customer</a>
              </>
            ) : <p>This customer’s account was deleted.</p>}
          </div>
          <div className="card"><h2>{o.serviceName}</h2><OrderFacts order={o} /></div>
        </div>
      </div>
    </Page>
  )
}
