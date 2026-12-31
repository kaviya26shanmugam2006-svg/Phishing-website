import { useEffect, useState } from 'react'

// Dark / light theme. The choice is remembered in localStorage.
export default function useTheme() {
  const [theme, setTheme] = useState(() => { try { return localStorage.getItem('pg-theme') } catch { return null } })
  useEffect(() => {
    if (theme) document.documentElement.dataset.theme = theme
    try { if (theme) localStorage.setItem('pg-theme', theme) } catch { /* ignore */ }
  }, [theme])
  const toggle = () => {
    const dark = theme ? theme === 'dark' : matchMedia('(prefers-color-scheme:dark)').matches
    setTheme(dark ? 'light' : 'dark')
  }
  return toggle
}
