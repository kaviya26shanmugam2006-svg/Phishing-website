import { useState } from 'react'
import { analyse } from '../ml/model.js'
import { RiskBar } from './HistoryPage.jsx'
import printReport from '../hooks/printReport.js'

// Check many URLs at once: paste them (one per line) or upload a .csv/.txt file.
export default function BulkPage({ model, addMany }) {
  const [text, setText] = useState('')
  const [rows, setRows] = useState([])
  const [error, setError] = useState('')

  const run = () => {
    setError('')
    const urls = text.split(/\r?\n/).map((l) => l.split(',')[0].trim()).filter((u) => u && !/\s/.test(u) && !/^urls?$/i.test(u)).slice(0, 200)
    const out = []
    urls.forEach((u) => { try { out.push(analyse(u, model)) } catch { /* skip invalid line */ } })
    if (!out.length) { setError('No valid URLs found. Put one URL per line.'); setRows([]); return }
    setRows(out); addMany(out)
  }
  const onFile = (e) => { const f = e.target.files[0]; if (f) f.text().then(setText) }
  const download = () => {
    const csv = ['url,result,risk,red_flags', ...rows.map((r) => `"${r.url}",${r.bad ? 'Phishing' : 'Legitimate'},${r.risk},${r.flags.length}`)].join('\n')
    const a = document.createElement('a')
    a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }))
    a.download = 'phishguard-results.csv'; a.click()
  }

  return (
    <>
      <h2 className="ph">Bulk URL checker</h2>
      <p className="lead noprint">Paste one URL per line (up to 200) or upload a CSV file. Results can be downloaded as CSV or saved as PDF.</p>
      <textarea className="noprint" value={text} onChange={(e) => setText(e.target.value)} placeholder={'https://www.google.com\nhttp://192.168.4.20/sbi/login.php'} aria-label="URLs, one per line" />
      <input className="file noprint" type="file" accept=".csv,.txt" onChange={onFile} aria-label="Upload CSV file" />
      <div className="btnrow"><button className="go" onClick={run}>Check all</button></div>
      <div className="err" role="alert">{error}</div>
      {rows.length > 0 && (
        <div className="card tw">
          <p style={{ marginTop: 0, fontWeight: 700 }}>{rows.length} checked, {rows.filter((r) => r.bad).length} phishing</p>
          <table>
            <thead><tr><th>URL</th><th>Result</th><th>Risk</th><th>Flags</th></tr></thead>
            <tbody>{rows.map((r, i) => (
              <tr key={i}><td className="u">{r.url}</td><td style={{ fontWeight: 700, color: r.bad ? 'var(--bad)' : 'var(--ok)' }}>{r.bad ? 'Phishing' : 'Legitimate'}</td><td><RiskBar risk={r.risk} /></td><td>{r.flags.length}</td></tr>
            ))}</tbody>
          </table>
          <div className="btnrow"><button className="sec" onClick={download}>Download CSV</button><button className="sec" onClick={() => printReport('bulk results')}>Save as PDF</button></div>
        </div>
      )}
    </>
  )
}
