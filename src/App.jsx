import { useEffect, useState } from 'react'
import useHash from './hooks/useHash.js'
import useTheme from './hooks/useTheme.js'
import useHistory from './hooks/useHistory.js'
import { loadModel } from './ml/model.js'
import Navbar from './components/Navbar.jsx'
import CheckPage from './pages/CheckPage.jsx'
import DashboardPage from './pages/DashboardPage.jsx'
import BulkPage from './pages/BulkPage.jsx'
import HistoryPage from './pages/HistoryPage.jsx'

const TITLES = {
  check: 'PhishGuard: AI Phishing Link Checker, Check Any URL Before You Click', dashboard: 'Dashboard | PhishGuard',
  bulk: 'Bulk URL checker | PhishGuard', history: 'Scan history | PhishGuard',
}

// App = the frame (navbar + footer) and the shared data (model, history).
export default function App() {
  const route = useHash()
  const toggleTheme = useTheme()
  const { history, add, addMany, clear } = useHistory()
  const [model] = useState(loadModel)

  useEffect(() => { document.title = TITLES[route] }, [route])
  // Soft glow that follows the mouse.
  useEffect(() => {
    const move = (e) => { document.body.style.setProperty('--mx', e.clientX + 'px'); document.body.style.setProperty('--my', e.clientY + 'px') }
    window.addEventListener('pointermove', move)
    return () => window.removeEventListener('pointermove', move)
  }, [])

  const pages = {
    check: <CheckPage model={model} addHistory={add} />,
    dashboard: <DashboardPage history={history} model={model} addMany={addMany} />,
    bulk: <BulkPage model={model} addMany={addMany} />,
    history: <HistoryPage history={history} clear={clear} />,
  }
  return (
    <div className="wrap">
      {/* Shown only when printing / saving as PDF */}
      <div className="print-head"><b>PhishGuard report</b><div>{TITLES[route].split('|')[0].split(':')[0].trim()} · {new Date().toLocaleString()}</div></div>
      <Navbar route={route} onToggleTheme={toggleTheme} />
      <main key={route} className="view">{pages[route]}</main>
      <footer><p className="note">AI-Based Phishing Website Detection System. Results are a risk estimate, not a guarantee. Everything runs in your browser; no data is sent anywhere.</p></footer>
    </div>
  )
}
