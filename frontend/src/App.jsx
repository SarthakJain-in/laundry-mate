import { Link, Navigate, Route, Routes } from 'react-router'
import { CustomerLayout, GuestLayout } from './components/Layout.jsx'
import Toasts from './components/Toasts.jsx'
import { Account, Language, Location, Notifications } from './pages/Account.jsx'
import { Login, Signup } from './pages/Auth.jsx'
import Book from './pages/Book.jsx'
import Home from './pages/Home.jsx'
import { About, Contact, Help, Privacy } from './pages/Info.jsx'
import { OrderDetails, Orders } from './pages/Orders.jsx'
import OwnerLayout from './pages/owner/OwnerLayout.jsx'
import { OwnerOrder, OwnerOrders } from './pages/owner/OwnerOrders.jsx'
import OwnerOverview from './pages/owner/OwnerOverview.jsx'
import OwnerSetup from './pages/owner/OwnerSetup.jsx'
import { ChangePassword, DeleteAccount, EditProfile } from './pages/Profile.jsx'
import WalletPage from './pages/Wallet.jsx'

const NotFound = () => (
  <main><div className="empty"><h1>Page not found</h1><Link to="/" className="button">Go home</Link></div></main>
)

export default function App() {
  return (
    <>
      <Routes>
        <Route index element={<Navigate to="/home" replace />} />
        <Route element={<GuestLayout />}>
          <Route path="login" element={<Login />} />
          <Route path="signup" element={<Signup />} />
        </Route>
        <Route element={<CustomerLayout />}>
          <Route path="home" element={<Home />} />
          <Route path="book/:serviceId" element={<Book />} />
          <Route path="orders" element={<Orders />} />
          <Route path="orders/:orderNumber" element={<OrderDetails />} />
          <Route path="wallet" element={<WalletPage />} />
          <Route path="account" element={<Account />} />
          <Route path="account/edit" element={<EditProfile />} />
          <Route path="account/location" element={<Location />} />
          <Route path="account/password" element={<ChangePassword />} />
          <Route path="account/delete" element={<DeleteAccount />} />
          <Route path="account/notifications" element={<Notifications />} />
          <Route path="account/language" element={<Language />} />
          <Route path="help" element={<Help />} />
          <Route path="contact" element={<Contact />} />
          <Route path="about" element={<About />} />
          <Route path="privacy" element={<Privacy />} />
        </Route>
        <Route path="owner" element={<OwnerLayout />}>
          <Route index element={<OwnerOverview />} />
          <Route path="orders" element={<OwnerOrders />} />
          <Route path="orders/:id" element={<OwnerOrder />} />
        </Route>
        <Route path="owner/setup" element={<OwnerSetup />} />
        <Route path="owner/login" element={<Navigate to="/login" replace />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
      <Toasts />
    </>
  )
}
