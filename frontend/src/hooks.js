import { useEffect, useState } from 'react'
import { api } from './api.js'

/** Loads `path`, and again whenever it changes. Keeps old data visible while refreshing. */
export function useFetch(path) {
  const [state, setState] = useState({ data: null, error: '' })
  const [version, setVersion] = useState(0)

  useEffect(() => {
    let current = true
    api.get(path).then(
      (data) => current && setState({ data, error: '' }),
      (error) => current && setState({ data: null, error: error.message }),
    )
    return () => { current = false }
  }, [path, version])

  return { ...state, reload: () => setVersion((v) => v + 1) }
}

/** Runs a form or button action, tracking busy and error state. */
export function useAction(action) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function run(...args) {
    if (busy) return
    setBusy(true)
    setError('')
    try {
      await action(...args)
    } catch (e) {
      setError(e.message)
    } finally {
      setBusy(false)
    }
  }
  return { run, busy, error, setError }
}

/** Form version of useAction: passes the field values as a plain object. */
export function useForm(action) {
  const { run, ...state } = useAction(action)
  function onSubmit(event) {
    event.preventDefault()
    run(Object.fromEntries(new FormData(event.currentTarget)), event.currentTarget)
  }
  return { onSubmit, ...state }
}
