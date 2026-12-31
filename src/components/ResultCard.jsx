import { useEffect, useMemo, useRef, useState } from 'react'
import useCountUp from '../hooks/useCountUp.js'
import { explain } from '../ml/features.js'
import printReport from '../hooks/printReport.js'

const CIRC = 339.3 // circumference of the gauge ring (2 * pi * 54)
const colorFor = (risk) => (risk < 30 ? 'var(--ok)' : risk < 50 ? 'var(--warn)' : 'var(--bad)')
// Short text shown inside each tile.
const tileValue = (term, f) => ({
  Length: `${f.url_length} chars`, HTTPS: f.is_https ? 'Yes' : 'No', Subdomains: f.subdomains,
  Hyphens: f.hyphens, 'Bait words': f.keyword_hits, Digits: `${Math.round(f.digit_ratio * 100)}%`,
})[term]

// The big result box: gauge, verdict, red flags, tiles and the explanations.
export default function ResultCard({ r }) {
  const ref = useRef(null)
  const [filled, setFilled] = useState(false) // starts false so the ring animates from empty
  const shown = useCountUp(r.risk)
  const color = colorFor(r.risk)
  const items = useMemo(() => explain(r.f, r.url), [r])
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    const id = requestAnimationFrame(() => setFilled(true))
    ref.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
    return () => cancelAnimationFrame(id)
  }, [])

  // Confetti pieces for a safe result (random directions, made once per result).
  const confetti = useMemo(() => (r.bad ? [] : Array.from({ length: 28 }, (_, i) => {
    const a = Math.random() * 6.28, d = 100 + Math.random() * 80
    return { '--x': Math.cos(a) * d + 'px', '--y': Math.sin(a) * d + 'px', background: ['var(--ok)', 'var(--brand)', 'var(--brand2)'][i % 3] }
  })), [r])

  const copy = async () => {
    try { await navigator.clipboard.writeText(`PhishGuard: ${r.bad ? 'Phishing' : 'Legitimate'} (${r.risk}% risk) - ${r.url}`); setCopied(true); setTimeout(() => setCopied(false), 1800) } catch { /* clipboard blocked */ }
  }

  return (
    <div ref={ref} className={`card res ${r.bad ? 'bad shake' : 'good'}`} aria-live="polite">
      <div style={{ textAlign: 'center' }}>
        <div className="gauge">
          <svg width="200" height="200" viewBox="0 0 120 120">
            <circle cx="60" cy="60" r="54" stroke="var(--line)" />
            <circle id="ring" cx="60" cy="60" r="54" stroke={color} strokeDasharray={CIRC} strokeDashoffset={filled ? CIRC * (1 - r.risk / 100) : CIRC} />
          </svg>
          <div className="gc"><span className="num" style={{ color }}>{shown}%</span><small>phishing risk</small></div>
          {confetti.map((s, i) => <span key={i} className="pt" style={s} />)}
        </div>
        <span className="pill" style={{ color, background: `color-mix(in srgb, ${color} 14%, transparent)` }}>{r.bad ? 'Phishing' : 'Legitimate'}</span>
        <div style={{ color: 'var(--mute)', overflowWrap: 'anywhere', fontSize: '.85rem', marginTop: '.8rem' }}>{r.url}</div>
      </div>

      <div>
        <h2>Why this verdict</h2>
        {(r.flags.length ? r.flags : ['No common phishing red flags found in this URL.']).map((t, i) => (
          <div key={t} className={`flag${r.flags.length ? '' : ' safe'}`} style={{ animationDelay: i * 90 + 'ms' }}>{r.flags.length ? '⚠ ' : '✓ '}{t}</div>
        ))}
        <div className="tiles">
          {items.map((it) => (
            <div key={it.term} className={`tile ${it.status}`}>
              <small>{it.term}</small><b>{tileValue(it.term, r.f)}</b>
            </div>
          ))}
        </div>
        <div className="tip">
          {r.bad
            ? 'Do not enter passwords or card details on this site. Type the official address yourself instead of following the link.'
            : 'Looks fine from the URL alone, but stay careful: always check the sender before logging in.'}
        </div>
        <div className="btnrow">
          <button className="sec" onClick={copy}>{copied ? 'Copied!' : 'Copy summary'}</button>
          <button className="sec" onClick={() => printReport('report ' + r.url.replace(/^https?:\/\//, '').slice(0, 30))}>Save report as PDF</button>
        </div>
      </div>

      <details className="gl" open>
        <summary>What do these numbers mean?</summary>
        <div id="gloss">
          {items.map((it) => {
            const c = it.status === 'bad' ? 'var(--bad)' : it.status === 'warn' ? 'var(--warn)' : 'var(--ok)'
            const tag = it.status === 'bad' ? 'suspicious' : it.status === 'warn' ? 'watch' : 'normal'
            return (
              <div className="gi" key={it.term}>
                <b>{it.term}</b>
                <span className="st" style={{ color: c, background: `color-mix(in srgb, ${c} 14%, transparent)` }}>{it.value} ({tag})</span>
                <p>{it.text}</p>
              </div>
            )
          })}
        </div>
      </details>
    </div>
  )
}
