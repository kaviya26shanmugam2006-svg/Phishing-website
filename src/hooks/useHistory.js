import { useEffect, useState } from 'react'

// Scan history, saved in the browser (localStorage) so it survives a refresh.
export default function useHistory() {
  const [history, setHistory] = useState(() => { try { return JSON.parse(localStorage.getItem('pg-history')) || [] } catch { return [] } })
  useEffect(() => { try { localStorage.setItem('pg-history', JSON.stringify(history.slice(0, 500))) } catch { /* ignore */ } }, [history])
  const strip = (r) => ({ url: r.url, risk: r.risk, bad: r.bad, time: Date.now() })
  const add = (r) => setHistory((h) => [strip(r), ...h])
  const addMany = (list) => setHistory((h) => [...list.map(strip), ...h])
  const clear = () => setHistory([])
  return { history, add, addMany, clear }
}
