import { ArrowDownLeft, ArrowUpRight, Plus } from 'lucide-react'
import { useRef, useState } from 'react'
import { api } from '../api.js'
import { Field, Loading, Notice, Page } from '../components/ui.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import { formatDateTime, rupees } from '../format.js'
import { useAction, useFetch } from '../hooks.js'
import { toast } from '../toast.js'

export default function WalletPage() {
  const { user, setUser } = useAuth()
  const { data, error, reload } = useFetch('/wallet')
  const dialog = useRef(null)
  const [amount, setAmount] = useState('500')
  const add = useAction(async () => {
    const { balance } = await api.post('/wallet/add', { amount })
    setUser({ ...user, wallet: balance })
    dialog.current.close()
    toast(`${rupees(Number(amount))} added to your wallet`)
    reload()
  })
  return (
    <Page slim title="Wallet">
      {!data ? <Loading error={error} /> : (
        <>
          <div className="purse">
            <span>Available balance</span>
            <span className="balance amount">{rupees(data.balance)}</span>
            <button type="button" onClick={() => { add.setError(''); dialog.current.showModal() }}><Plus size={20} /> Add money</button>
          </div>
          <div className="card">
            <h2>Activity</h2>
            {data.transactions.length === 0 && <p className="muted">Money you add and spend will show up here.</p>}
            <ul className="ledger">
              {data.transactions.map((t) => (
                <li key={t._id} className={t.amount > 0 ? 'in' : ''}>
                  <span className="dot">{t.amount > 0 ? <ArrowDownLeft size={20} /> : <ArrowUpRight size={20} />}</span>
                  <span>{t.note}<small>{formatDateTime(t.createdAt)}</small></span>
                  <span className="amount">{t.amount > 0 ? '+' : '−'}{rupees(Math.abs(t.amount))}</span>
                </li>
              ))}
            </ul>
          </div>
        </>
      )}
      <dialog ref={dialog} aria-labelledby="add-money">
        <form onSubmit={(e) => { e.preventDefault(); add.run() }}>
          <h2 id="add-money">Add money</h2>
          <div className="chips">
            {['200', '500', '1000', '2000'].map((n) => (
              <button type="button" key={n} className={`chip ${amount === n ? 'active' : ''}`} aria-pressed={amount === n} onClick={() => setAmount(n)}>{rupees(Number(n))}</button>
            ))}
          </div>
          <Field label="Amount (₹)" type="number" min="1" max="10000" step="1" value={amount} onChange={(e) => setAmount(e.target.value)} hint="Demo money only. No payment is taken." required />
          <Notice>{add.error}</Notice>
          <div className="actions">
            <button disabled={add.busy}>Add to wallet</button>
            <button type="button" className="secondary" onClick={() => dialog.current.close()}>Cancel</button>
          </div>
        </form>
      </dialog>
    </Page>
  )
}
