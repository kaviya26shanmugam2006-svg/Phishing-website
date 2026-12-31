import { analyse } from '../ml/model.js'

const SAMPLE = ['https://www.google.com', 'https://github.com/about', 'https://www.wikipedia.org', 'http://paypal.secure-login.verify-account.xyz/signin',
  'http://192.168.4.20/sbi/login.php', 'http://bit.ly/ab12x', 'http://hdfc-bank-verify-account-123.top/login/index.html', 'https://www.irctc.co.in']

// Charts drawn with plain CSS (no chart library needed).
export default function DashboardPage({ history, model, addMany }) {
  const total = history.length
  const bad = history.filter((h) => h.bad).length
  const p = total ? (bad / total) * 100 : 0
  const bins = [0, 0, 0, 0, 0]
  history.forEach((h) => { bins[Math.min(Math.floor(h.risk / 20), 4)]++ })
  const max = Math.max(...bins, 1)
  const loadSample = () => addMany(SAMPLE.map((u) => analyse(u, model)))

  return (
    <>
      <h2 className="ph">Dashboard</h2>
      <div className="stats">
        <div className="card"><small>Total scans</small><b>{total}</b></div>
        <div className="card"><small>Phishing found</small><b style={{ color: 'var(--bad)' }}>{bad}</b></div>
        <div className="card"><small>Phishing rate</small><b>{Math.round(p * 10) / 10}%</b></div>
      </div>
      <button className="sec" onClick={loadSample}>Load sample scans</button>
      <div className="row2">
        <div className="card">
          <h2>Legitimate vs phishing</h2>
          <div className="donut" style={{ background: total ? `conic-gradient(var(--bad) 0 ${p}%, var(--ok) ${p}% 100%)` : 'var(--line)' }} />
          <p style={{ textAlign: 'center', fontSize: '.9rem', color: 'var(--mute)', margin: '.8rem 0 0' }}>{total ? `${total - bad} legitimate, ${bad} phishing` : 'No scans yet'}</p>
        </div>
        <div className="card">
          <h2>Risk score distribution</h2>
          <div className="bars">
            {bins.map((v, i) => <div key={i}><b style={{ height: (v / max) * 100 }} />{v} ({i * 20}-{i * 20 + 20})</div>)}
          </div>
        </div>
      </div>
    </>
  )
}
