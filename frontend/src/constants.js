// Keep in step with backend/src/constants.js, which has the final say.
import { Banknote, Clock3, CreditCard, PackageCheck, Shirt, ShoppingBag, Smartphone, Truck, Wallet, WashingMachine } from 'lucide-react'

export const STATUSES = [
  { value: 'Pending', icon: Clock3, text: 'We have your booking and will collect your laundry soon.' },
  { value: 'Picked Up', icon: ShoppingBag, text: 'Your laundry is with us.' },
  { value: 'Washing', icon: WashingMachine, text: 'Your clothes are being cleaned.' },
  { value: 'Ironing', icon: Shirt, text: 'Smoothing out the last creases.' },
  { value: 'Out for Delivery', icon: Truck, text: 'Fresh clothes are on the way to you.' },
  { value: 'Delivered', icon: PackageCheck, text: 'All done. Enjoy your fresh clothes!' },
]
export const statusIndex = (status) => STATUSES.findIndex((s) => s.value === status)

export const PAYMENT_METHODS = [
  { value: 'UPI', label: 'UPI', icon: Smartphone },
  { value: 'Card', label: 'Card', icon: CreditCard, hint: 'Credit or debit' },
  { value: 'Cash on Delivery', label: 'Cash', icon: Banknote, hint: 'Pay on delivery' },
  { value: 'Wallet', label: 'Wallet', icon: Wallet },
]
export const EXPRESS_CHARGE = 50
export const PICKUP_SLOTS = [
  { value: '09:00 AM - 11:00 AM', label: '9 – 11 am', period: 'Morning', start: 9 },
  { value: '11:00 AM - 01:00 PM', label: '11 am – 1 pm', period: 'Morning', start: 11 },
  { value: '02:00 PM - 04:00 PM', label: '2 – 4 pm', period: 'Afternoon', start: 14 },
  { value: '04:00 PM - 06:00 PM', label: '4 – 6 pm', period: 'Afternoon', start: 16 },
  { value: '06:00 PM - 08:00 PM', label: '6 – 8 pm', period: 'Evening', start: 18 },
]
