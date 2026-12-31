import { useEffect, useState } from 'react'

// Tiny router: the page is chosen by the part after # in the address (#check, #dashboard ...).
export const ROUTES = ['check', 'dashboard', 'bulk', 'history']

export default function useHash() {
  const read = () => { const h = location.hash.slice(1); return ROUTES.includes(h) ? h : 'check' }
  const [route, setRoute] = useState(read)
  useEffect(() => {
    const on = () => { setRoute(read()); window.scrollTo({ top: 0 }) }
    window.addEventListener('hashchange', on)
    return () => window.removeEventListener('hashchange', on)
  }, [])
  return route
}
