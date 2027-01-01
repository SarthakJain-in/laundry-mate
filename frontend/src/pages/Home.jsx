import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router'
import { ServiceArt, serviceTint } from '../components/Art.jsx'
import { Loading, Progress } from '../components/ui.jsx'
import { statusIndex, STATUSES } from '../constants.js'
import { useAuth } from '../context/AuthContext.jsx'
import { formatDay, rupees } from '../format.js'
import { useFetch } from '../hooks.js'

function greeting() {
  const hour = new Date().getHours()
  return hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening'
}

/** Shows what matters most right now: an order on its way, or the first-order offer. */
function Hero({ orders }) {
  const active = orders.find((o) => o.status !== 'Delivered')
  if (active) {
    return (
      <Link className="hero" to={`/orders/${active.orderNumber}`}>
        <div>
          <p>Order #{active.orderNumber}, {active.serviceName}</p>
          <h2>{active.status === 'Pending' ? `Pickup on ${formatDay(active.pickupDate)}` : active.status}</h2>
          <Progress status={active.status} />
          <p>{STATUSES[statusIndex(active.status)].text}</p>
          <span className="button small">Track order</span>
        </div>
        <span className="art-tile"><ServiceArt name={active.serviceName} /></span>
      </Link>
    )
  }
  if (orders.length === 0) {
    return (
      <div className="hero">
        <div>
          <h2>20% off your first order</h2>
          <p>Pick a service below. The discount is taken off at checkout, no code needed.</p>
        </div>
        <ServiceArt />
      </div>
    )
  }
  return null
}

export default function Home() {
  const { user } = useAuth()
  const services = useFetch('/services')
  const orders = useFetch('/orders')
  return (
    <section className="page">
      <h1>{greeting()}, {user.name.split(' ')[0]}</h1>
      {orders.data && <Hero orders={orders.data.orders} />}
      <h2>What needs cleaning?</h2>
      {!services.data ? <Loading error={services.error} /> : (
        <div className="services">
          {services.data.services.map((s) => (
            <Link key={s._id} className="service" to={`/book/${s._id}`}>
              <span className={`service-top tint-${serviceTint(s.name)}`}><ServiceArt name={s.name} /></span>
              <span className="service-body">
                <h3>{s.name}</h3>
                <p className="muted">{s.description}</p>
                <p className="price">{rupees(s.price)} <small>per kg</small></p>
                <span className="go"><ArrowRight size={22} /></span>
              </span>
            </Link>
          ))}
        </div>
      )}
    </section>
  )
}
