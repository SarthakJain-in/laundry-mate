const money = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', minimumFractionDigits: 0, maximumFractionDigits: 2 })
export const rupees = (value) => money.format(value)

const day = (value, options) => new Date(`${value}T00:00:00`).toLocaleDateString('en-IN', options)
export const formatDate = (value) => day(value, { day: 'numeric', month: 'short', year: 'numeric' })
export const formatDay = (value) => day(value, { weekday: 'short', day: 'numeric', month: 'short' })
export const dayParts = (value) => ({
  weekday: day(value, { weekday: 'short' }), date: day(value, { day: 'numeric' }), month: day(value, { month: 'short' }),
})

export const formatDateTime = (value) =>
  new Date(value).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })

/** Local date as YYYY-MM-DD, `offset` days from today. */
export function dateFromToday(offset = 0) {
  const d = new Date()
  d.setDate(d.getDate() + offset)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

export const initials = (name) =>
  name.trim().split(/\s+/).slice(0, 2).map((w) => [...w][0]).join('').toUpperCase()
