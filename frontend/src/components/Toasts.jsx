import { useEffect, useState } from 'react'

export default function Toasts() {
  const [current, setCurrent] = useState(null)

  useEffect(() => {
    let timer
    const show = (event) => {
      clearTimeout(timer)
      setCurrent({ ...event.detail, id: Date.now() })
      timer = setTimeout(() => setCurrent(null), event.detail.action ? 7000 : 4000)
    }
    window.addEventListener('toast', show)
    return () => {
      clearTimeout(timer)
      window.removeEventListener('toast', show)
    }
  }, [])

  return (
    <div className="toast-area" role="status">
      {current && (
        <div className="toast" key={current.id}>
          {current.message}
          {current.action && (
            <button type="button" onClick={() => { setCurrent(null); current.action.run() }}>{current.action.label}</button>
          )}
        </div>
      )}
    </div>
  )
}
