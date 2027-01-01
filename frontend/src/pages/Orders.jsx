import { useState } from 'react'
import { Link, useParams } from 'react-router'
import { ServiceArt, serviceTint } from '../components/Art.jsx'
import StatusTrack from '../components/StatusTrack.jsx'
import { Details, Loading, Page, Progress, StatusBadge } from '../components/ui.jsx'
import { formatDate, formatDay, rupees } from '../format.js'
import { useFetch } from '../hooks.js'

export function Orders() {
  const { data, error } = useFetch('/orders')
  const [picked, setTab] = useState(null)
  if (!data) return <Page title="Orders"><Loading error={error} /></Page>

  const groups = { active: [], past: [] }
  for (const o of data.orders) groups[o.status === 'Delivered' ? 'past' : 'active'].push(o)
  const tab = picked ?? (groups.active.length || !groups.past.length ? 'active' : 'past')
  return (
    <Page title="Orders" action={(
      <div className="segmented">
        {[['active', 'In progress'], ['past', 'Delivered']].map(([id, label]) => (
          <button type="button" key={id} className={tab === id ? 'active' : ''} aria-pressed={tab === id} onClick={() => setTab(id)}>{label} ({groups[id].length})</button>
        ))}
      </div>
    )}>
      {groups[tab].length === 0 ? (
        <div className="empty">
          <ServiceArt />
          <h2>{tab === 'active' ? 'Nothing in the wash' : 'No delivered orders yet'}</h2>
          <Link className="button" to="/home">Book a service</Link>
        </div>
      ) : (
        <div className="list">
          {groups[tab].map((o) => (
            <Link key={o._id} className="order-card" to={`/orders/${o.orderNumber}`}>
              <span className={`art-tile tint-${serviceTint(o.serviceName)}`}><ServiceArt name={o.serviceName} /></span>
              <span className="grow">
                <strong>{o.serviceName}, {o.quantity} kg</strong>
                <small>#{o.orderNumber}, pickup {formatDay(o.pickupDate)}</small>
                {tab === 'active' && <Progress status={o.status} />}
              </span>
              <span className="end"><span className="amount">{rupees(o.totalAmount)}</span><StatusBadge status={o.status} /></span>
            </Link>
          ))}
        </div>
      )}
    </Page>
  )
}

export function OrderDetails() {
  const { orderNumber } = useParams()
  const { data, error } = useFetch(`/orders/${encodeURIComponent(orderNumber)}`)
  const o = data?.order
  return (
    <Page title={`Order #${orderNumber}`} back="/orders" action={o && <Link className="button secondary small" to={`/book/${o.service}`}>Book again</Link>}>
      {!o ? <Loading error={error} /> : (
        <div className="split">
          <div className="card"><StatusTrack status={o.status} /></div>
          <div className="card">
            <div className="identity">
              <span className={`art-tile tint-${serviceTint(o.serviceName)}`}><ServiceArt name={o.serviceName} /></span>
              <h2>{o.serviceName}</h2>
            </div>
            <OrderFacts order={o} />
          </div>
        </div>
      )}
    </Page>
  )
}

export const OrderFacts = ({ order: o }) => (
  <>
    <Details rows={[
      ['Weight', `${o.quantity} kg at ${rupees(o.price)}`],
      ['Pickup', formatDate(o.pickupDate)],
      ['Time', o.pickupTime],
      ['Delivery', o.deliveryPreference],
      o.deliveryCharge > 0 && ['Delivery charge', rupees(o.deliveryCharge)],
      o.discount > 0 && ['First order discount', `−${rupees(o.discount)}`],
      ['Payment', o.paymentMethod],
    ]} />
    <p className="total"><span>Total</span><strong className="amount">{rupees(o.totalAmount)}</strong></p>
  </>
)
