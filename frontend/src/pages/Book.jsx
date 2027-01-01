import { Check, Minus, Plus, Truck, Zap } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, Navigate, useNavigate, useParams, useSearchParams } from 'react-router'
import { api } from '../api.js'
import { ServiceArt, serviceTint } from '../components/Art.jsx'
import { Choices, Details, Field, Loading, Notice, Page } from '../components/ui.jsx'
import { EXPRESS_CHARGE, PAYMENT_METHODS, PICKUP_SLOTS } from '../constants.js'
import { useAuth } from '../context/AuthContext.jsx'
import { dateFromToday, dayParts, formatDay, rupees } from '../format.js'
import { useAction, useFetch } from '../hooks.js'

const STEPS = ['Your load', 'Pickup', 'Payment']
const DELIVERY = [
  { value: 'Standard Delivery', label: 'Standard', hint: '24 hours, free', icon: Truck },
  { value: 'Express Delivery', label: 'Express', hint: `Same day, +${rupees(EXPRESS_CHARGE)}`, icon: Zap },
]
const clamp = (n) => Math.max(1, Math.min(100, Math.round(n) || 1))
const isOpen = (slot, date) => date !== dateFromToday() || new Date().getHours() < slot.start
const newId = () => Array.from(crypto.getRandomValues(new Uint8Array(16)), (b) => b.toString(16).padStart(2, '0')).join('')

export default function Book() {
  const { serviceId } = useParams()
  const { data, error } = useFetch(`/services/${serviceId}`)
  if (!data) return <Page title="Book a service" back="/home"><Loading error={error} /></Page>
  return <Booking service={data.service} />
}

// Each step is its own address (?step=2), so the browser Back button moves one step back.
function Booking({ service }) {
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const [booking, setBooking] = useState({ quantity: 1, deliveryPreference: 'Standard Delivery', pickupDate: '', pickupTime: '' })
  const [order, setOrder] = useState(null)
  const step = Number(params.get('step')) || 1
  const change = (values) => setBooking((b) => ({ ...b, ...values }))
  const go = (n) => navigate(`?step=${n}`)

  if (order) return <Confirmed order={order} />
  // For example after a reload, which clears the choices made so far.
  if (step > 2 && !booking.pickupTime) return <Navigate to="?step=1" replace />

  const express = booking.deliveryPreference === 'Express Delivery'
  const estimate = service.price * booking.quantity + (express ? EXPRESS_CHARGE : 0)
  return (
    <Page slim title={service.name} back={step > 1 ? `?step=${step - 1}` : '/home'}>
      <ol className="steps">
        {STEPS.map((s, i) => <li key={s} className={i < step ? 'on' : ''} aria-current={i === step - 1 ? 'step' : undefined}>{s}</li>)}
      </ol>
      {step === 1 && <Load key="1" {...{ service, booking, change, estimate }} next={() => go(2)} />}
      {step === 2 && <Pickup key="2" {...{ booking, change, estimate }} next={() => go(3)} />}
      {step >= 3 && <Payment key="3" {...{ service, booking }} onDone={setOrder} />}
    </Page>
  )
}

function Bar({ label, amount, children }) {
  return (
    <div className="bar">
      <span><small>{label}</small><strong className="amount">{amount}</strong></span>
      {children}
    </div>
  )
}

function Load({ service, booking, change, estimate, next }) {
  const { quantity } = booking
  return (
    <form className="step" onSubmit={(e) => { e.preventDefault(); next() }}>
      <div className={`quantity tint-${serviceTint(service.name)}`}>
        <ServiceArt name={service.name} />
        <div className="stepper">
          <button type="button" aria-label="Less" disabled={quantity <= 1} onClick={() => change({ quantity: clamp(quantity - 1) })}><Minus /></button>
          <label>
            <input type="number" min="1" max="100" aria-label="Weight in kg" value={quantity || ''}
              onChange={(e) => change({ quantity: e.target.value === '' ? 0 : clamp(Number(e.target.value)) })}
              onBlur={() => change({ quantity: clamp(quantity) })} required />kg
          </label>
          <button type="button" aria-label="More" disabled={quantity >= 100} onClick={() => change({ quantity: clamp(quantity + 1) })}><Plus /></button>
        </div>
        <div className="chips">
          {[2, 5, 8, 12].map((n) => (
            <button type="button" key={n} className={`chip ${quantity === n ? 'active' : ''}`} aria-pressed={quantity === n} onClick={() => change({ quantity: n })}>{n} kg</button>
          ))}
        </div>
      </div>
      <Choices legend="How soon do you need it back?" name="delivery" options={DELIVERY} value={booking.deliveryPreference}
        onChange={(deliveryPreference) => change({ deliveryPreference })} />
      <Bar label="Before any discount" amount={rupees(estimate)}><button>Choose pickup</button></Bar>
    </form>
  )
}

function Pickup({ booking, change, estimate, next }) {
  const [otherDate, setOtherDate] = useState(false)
  const days = Array.from({ length: 10 }, (_, i) => dateFromToday(i)).filter((d) => PICKUP_SLOTS.some((s) => isOpen(s, d)))
  function pickDate(pickupDate) {
    const slot = PICKUP_SLOTS.find((s) => s.value === booking.pickupTime)
    change({ pickupDate, pickupTime: slot && isOpen(slot, pickupDate) ? slot.value : '' })
  }
  return (
    <form className="step" onSubmit={(e) => { e.preventDefault(); next() }}>
      <fieldset className="choices">
        <legend>Which day should we come?</legend>
        {otherDate ? (
          <Field label="Pickup date" type="date" min={days[0]} value={booking.pickupDate} onChange={(e) => pickDate(e.target.value)} required />
        ) : (
          <div className="days">
            {days.map((d) => {
              const { weekday, date, month } = dayParts(d)
              return (
                <label key={d} className="tile">
                  <input type="radio" name="day" value={d} checked={booking.pickupDate === d} onChange={() => pickDate(d)} required />
                  <small>{d === dateFromToday() ? 'Today' : weekday}</small><b>{date}</b><small>{month}</small>
                </label>
              )
            })}
          </div>
        )}
        <div><button type="button" className="secondary small" onClick={() => setOtherDate(!otherDate)}>{otherDate ? 'Show next 10 days' : 'Pick a later date'}</button></div>
      </fieldset>
      {booking.pickupDate && (
        <Choices legend="What time suits you?" name="slot" value={booking.pickupTime} onChange={(pickupTime) => change({ pickupTime })}
          options={PICKUP_SLOTS.map((s) => ({ value: s.value, label: s.label, hint: s.period, disabled: !isOpen(s, booking.pickupDate) }))} />
      )}
      <Bar label={booking.pickupTime ? formatDay(booking.pickupDate) : 'Before any discount'} amount={rupees(estimate)}>
        <button disabled={!booking.pickupTime}>Review and pay</button>
      </Bar>
    </form>
  )
}

function Payment({ service, booking, onDone }) {
  const { user, setUser } = useAuth()
  const [checkout, setCheckout] = useState({ quote: null, error: '' })
  const [paymentMethod, setPaymentMethod] = useState('')

  useEffect(() => {
    let current = true
    // One id per checkout: pressing the button again after a lost reply cannot order twice.
    const requestId = newId()
    api.post('/orders/quote', { serviceId: service._id, ...booking }).then(
      ({ quote }) => current && setCheckout({ quote, requestId, error: '' }),
      (e) => current && setCheckout({ quote: null, error: e.message }),
    )
    return () => { current = false }
  }, [service, booking])

  const { quote, requestId } = checkout
  const pay = useAction(async () => {
    const { order } = await api.post('/orders', { serviceId: service._id, ...booking, paymentMethod, requestId })
    if (paymentMethod === 'Wallet') {
      api.get('/wallet').then(({ balance }) => setUser({ ...user, wallet: balance }), () => {})
    }
    onDone(order)
  })

  if (!quote) return <Loading error={checkout.error} />
  const short = user.wallet < quote.totalAmount
  const slot = PICKUP_SLOTS.find((s) => s.value === booking.pickupTime)
  return (
    <form className="step" onSubmit={(e) => { e.preventDefault(); pay.run() }}>
      <div className="card">
        <Details rows={[
          ['Pickup', `${formatDay(booking.pickupDate)}, ${slot.label}`],
          [`${quote.quantity} kg at ${rupees(quote.price)}`, rupees(quote.subtotal)],
          quote.discount > 0 && ['First order, 20% off', `−${rupees(quote.discount)}`],
          [quote.deliveryPreference, quote.deliveryCharge ? rupees(quote.deliveryCharge) : 'Free'],
        ]} />
      </div>
      <Choices legend="How would you like to pay?" name="payment" value={paymentMethod} onChange={setPaymentMethod}
        options={PAYMENT_METHODS.map((m) => (m.value !== 'Wallet' ? m
          : { ...m, disabled: short, hint: short ? `Only ${rupees(user.wallet)} left` : `${rupees(user.wallet)} available` }))} />
      <p className="muted">This is a demo, so UPI and card payments are recorded but no money is charged.</p>
      <Notice>{pay.error}</Notice>
      <Bar label="Total" amount={rupees(quote.totalAmount)}>
        <button disabled={pay.busy || !paymentMethod}>{pay.busy ? 'Placing order…' : 'Place order'}</button>
      </Bar>
    </form>
  )
}

function Confirmed({ order }) {
  const slot = PICKUP_SLOTS.find((s) => s.value === order.pickupTime)
  return (
    <section className="page slim">
      <div className="card center success">
        <span className="tick"><Check size={48} strokeWidth={3} /></span>
        <h1>You’re booked in</h1>
        <p>We’ll collect your laundry on <strong>{formatDay(order.pickupDate)}</strong>, <strong>{slot.label}</strong>.</p>
        <p className="muted">Order #{order.orderNumber}, {rupees(order.totalAmount)}, {order.paymentMethod}</p>
        <div className="actions">
          <Link className="button" to={`/orders/${order.orderNumber}`}>Track order</Link>
          <Link className="button secondary" to="/home">Back to home</Link>
        </div>
      </div>
    </section>
  )
}
