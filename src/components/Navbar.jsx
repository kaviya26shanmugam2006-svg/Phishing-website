import { useLayoutEffect, useRef } from 'react'

const TABS = [['check', 'Check a URL'], ['dashboard', 'Dashboard'], ['bulk', 'Bulk check'], ['history', 'History']]

// Top bar: logo, tabs with a sliding highlight, and the theme button.
export default function Navbar({ route, onToggleTheme }) {
  const tabsRef = useRef(null)
  const indRef = useRef(null)

  // Move the coloured highlight under the active tab.
  useLayoutEffect(() => {
    const move = () => {
      const active = tabsRef.current.querySelector('button.on')
      if (!active) return
      indRef.current.style.width = active.offsetWidth + 'px'
      indRef.current.style.transform = `translateX(${active.offsetLeft}px)`
    }
    move()
    window.addEventListener('resize', move)
    document.fonts?.ready.then(move)
    return () => window.removeEventListener('resize', move)
  }, [route])

  return (
    <header>
      <nav aria-label="Main">
        <div className="brand">
          <span className="logo">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z" /><path d="M8.5 12l2.5 2.5 4.5-5" /></svg>
          </span>PhishGuard
        </div>
        <div className="tabs" ref={tabsRef}>
          <span className="ind" ref={indRef} />
          {TABS.map(([id, label]) => (
            <button key={id} className={route === id ? 'on' : ''} onClick={() => { location.hash = id }}>{label}</button>
          ))}
        </div>
        <button className="tg" onClick={onToggleTheme} aria-label="Toggle light or dark theme">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M21 12.8A9 9 0 1111.2 3a7 7 0 009.8 9.8z" /></svg>
        </button>
      </nav>
    </header>
  )
}
