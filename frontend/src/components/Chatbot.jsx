import { Bot, Send, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { api } from '../api.js'

const QUICK = ['Services', 'Price', 'Order', 'Pickup', 'Payment']
const HELLO = { from: 'bot', text: 'Hello! Welcome to Laundry Assistant. How can I help you today?' }

export default function Chatbot() {
  const [open, setOpen] = useState(false)
  const [messages, setMessages] = useState([HELLO])
  const [text, setText] = useState('')
  const [typing, setTyping] = useState(false)
  const bottom = useRef(null)

  useEffect(() => {
    const show = () => setOpen(true)
    window.addEventListener('open-chat', show)
    return () => window.removeEventListener('open-chat', show)
  }, [])
  useEffect(() => {
    bottom.current?.scrollIntoView({ block: 'nearest' })
  }, [messages, typing, open])

  const add = (from, value) => setMessages((list) => [...list, { from, text: value }])

  async function send(value) {
    const message = value.trim()
    if (!message || typing) return
    add('user', message)
    setText('')
    setTyping(true)
    try {
      add('bot', (await api.post('/chatbot', { message })).reply)
    } catch (error) {
      add('bot', error.message)
    } finally {
      setTyping(false)
    }
  }

  if (!open) {
    return (
      <button type="button" className="chat-toggle" onClick={() => setOpen(true)} aria-label="Open chat assistant">
        <Bot size={26} />
      </button>
    )
  }
  return (
    <section className="chat" aria-label="Laundry Assistant">
      <header>
        <strong><Bot size={20} /> Laundry Assistant</strong>
        <button type="button" onClick={() => setOpen(false)} className="icon-button" aria-label="Close chat"><X size={20} /></button>
      </header>
      <div className="chat-body" aria-live="polite">
        {messages.map((m, i) => <p key={i} className={`bubble ${m.from}`}>{m.text}</p>)}
        {typing && <p className="bubble bot">Typing…</p>}
        <div className="chips">
          {QUICK.map((q) => <button type="button" className="chip" key={q} onClick={() => send(q)}>{q}</button>)}
        </div>
        <div ref={bottom} />
      </div>
      <form onSubmit={(e) => { e.preventDefault(); send(text) }}>
        <input value={text} onChange={(e) => setText(e.target.value)} maxLength={500} placeholder="Type your message" aria-label="Message" autoFocus />
        <button type="submit" aria-label="Send"><Send size={18} /></button>
      </form>
    </section>
  )
}
