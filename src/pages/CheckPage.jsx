import { useEffect, useRef, useState } from 'react'
import { analyse } from '../ml/model.js'
import Radar from '../components/Radar.jsx'
import Ticker from '../components/Ticker.jsx'
import HowItWorks from '../components/HowItWorks.jsx'
import ResultCard from '../components/ResultCard.jsx'

const EXAMPLES = [['Safe link', 'https://www.github.com/about'], ['Fake PayPal', 'http://paypal.secure-login.verify-account.xyz/signin'], ['IP address', 'http://192.168.4.20/sbi/login.php'], ['Short link', 'http://bit.ly/ab12x']]
const PLACEHOLDERS = ['https://www.google.com', 'paypal.secure-login.verify-account.xyz', 'http://192.168.4.20/bank/login', 'bit.ly/ab12x']
const STEP_TEXT = ['Reading URL structure', 'Measuring the URL features', 'Looking for red flags', 'Scoring with the model']
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
const still = () => matchMedia('(prefers-reduced-motion:reduce)').matches

// Home page: search box -> animated scanning steps -> result card.
export default function CheckPage({ model, addHistory }) {
  const [url, setUrl] = useState('')
  const [step, setStep] = useState(-1)      // -1 = not scanning, 0..3 = current step
  const [result, setResult] = useState(null)
  const [error, setError] = useState('')
  const [recent, setRecent] = useState([])
  const [ph, setPh] = useState(0)
  const inputRef = useRef(null)

  // Rotating placeholder + "/" shortcut to focus the box.
  useEffect(() => {
    const id = setInterval(() => setPh((p) => (p + 1) % PLACEHOLDERS.length), 2600)
    const key = (e) => { if (e.key === '/' && !/INPUT|TEXTAREA/.test(document.activeElement.tagName)) { e.preventDefault(); inputRef.current?.focus() } }
    window.addEventListener('keydown', key)
    return () => { clearInterval(id); window.removeEventListener('keydown', key) }
  }, [])

  async function check(raw) {
    const u = raw.trim()
    setError('')
    if (!u || /\s/.test(u)) { setError('Enter one valid URL (no spaces).'); return }
    let r
    try { r = analyse(u, model) } catch { setError('That does not look like a valid URL. Try something like https://example.com'); return }
    setResult(null)
    for (let i = 0; i < STEP_TEXT.length; i++) { setStep(i); await sleep(still() ? 0 : 280) }
    setStep(-1)
    setResult({ ...r, id: Date.now() })
    addHistory(r)
    setRecent((list) => [u, ...list.filter((x) => x !== u)].slice(0, 4))
  }

  return (
    <>
      <section style={{ position: 'relative' }}>
        <Radar />
        <span className="eyebrow noprint"><i />AI-powered, trained model running in your browser</span>
        <h1 className="noprint">Check any link<br /><span className="grad">before you click.</span></h1>
        <p className="lead noprint">Paste a web address and PhishGuard tells you whether it looks legitimate or phishing, with a risk score and a plain-English reason for every red flag.</p>
        <form className="search" onSubmit={(e) => { e.preventDefault(); check(url) }}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M10 13a5 5 0 007 0l3-3a5 5 0 00-7-7l-1 1" /><path d="M14 11a5 5 0 00-7 0l-3 3a5 5 0 007 7l1-1" /></svg>
          <kbd>/</kbd>
          <input ref={inputRef} value={url} onChange={(e) => setUrl(e.target.value)} placeholder={'e.g. ' + PLACEHOLDERS[ph]} aria-label="Website URL" autoComplete="off" />
          <button className="go" disabled={step >= 0}>Check URL</button>
        </form>
        <div className="ex">Try:
          {EXAMPLES.map(([label, u]) => <button key={label} type="button" onClick={() => { setUrl(u); check(u) }}>{label}</button>)}
        </div>
        {recent.length > 0 && (
          <div className="ex">Recent:
            {recent.map((u) => <button key={u} type="button" onClick={() => { setUrl(u); check(u) }}>{u.replace(/^https?:\/\//, '').slice(0, 28)}</button>)}
          </div>
        )}
        <div className="err noprint" role="alert">{error}</div>
        <div className="strip noprint"><div><b>19</b>URL features</div><div><b>{model.meta?.samples?.toLocaleString() || '?'}</b>URLs learned from</div><div><b>&lt; 1s</b>per check</div></div>
        <Ticker />
        {step >= 0 && (
          <div className="card" style={{ marginTop: '1.4rem' }}>
            <ul className="steps">{STEP_TEXT.map((t, i) => <li key={t} className={i < step ? 'done' : i === step ? 'run' : ''}>{t}</li>)}</ul>
          </div>
        )}
        {result && <div style={{ marginTop: '1.4rem' }}><ResultCard key={result.id} r={result} /></div>}
      </section>
      <HowItWorks />
    </>
  )
}
