const riskColor = (r) => (r >= 50 ? 'var(--bad)' : r >= 30 ? 'var(--warn)' : 'var(--ok)')

// Small bar + number used in tables.
export function RiskBar({ risk }) {
  return <><span className="rb"><i style={{ width: risk + '%', background: riskColor(risk) }} /></span>{risk}%</>
}

export default function HistoryPage({ history, clear }) {
  const bad = history.filter((h) => h.bad).length
  return (
    <>
      <h2 className="ph">Scan history</h2>
      <div className="stats">
        <div className="card"><small>Total scans</small><b>{history.length}</b></div>
        <div className="card"><small>Legitimate</small><b style={{ color: 'var(--ok)' }}>{history.length - bad}</b></div>
        <div className="card"><small>Phishing</small><b style={{ color: 'var(--bad)' }}>{bad}</b></div>
      </div>
      <div className="card tw">
        {history.length ? (
          <>
            <table>
              <thead><tr><th>URL</th><th>Result</th><th>Risk</th><th>When</th></tr></thead>
              <tbody>
                {history.slice(0, 100).map((h, i) => (
                  <tr key={i}><td className="u">{h.url}</td>
                    <td style={{ fontWeight: 700, color: h.bad ? 'var(--bad)' : 'var(--ok)' }}>{h.bad ? 'Phishing' : 'Legitimate'}</td>
                    <td><RiskBar risk={h.risk} /></td><td>{new Date(h.time).toLocaleString()}</td></tr>
                ))}
              </tbody>
            </table>
            <div className="btnrow"><button className="sec" onClick={clear}>Clear history</button></div>
          </>
        ) : <p style={{ margin: 0 }}>No scans yet. <a href="#check" style={{ color: 'var(--brand2)' }}>Check your first URL</a>.</p>}
      </div>
    </>
  )
}
