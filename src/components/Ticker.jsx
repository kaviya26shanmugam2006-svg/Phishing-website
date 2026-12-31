// Scrolling strip of common phishing tricks (educational).
const TIPS = ['@ in a link hides the real website', 'Fake sub-domains like paypal.verify-login.xyz', 'Raw IP addresses instead of a name', 'Short links hide where you land',
  'Missing HTTPS padlock', 'Urgent words: verify, secure, update', 'Look-alike letters (punycode)', 'Odd endings like .xyz, .top, .tk', 'Very long, messy URLs']

export default function Ticker() {
  return (
    <div className="tick" aria-hidden="true">
      <div className="trk">{[...TIPS, ...TIPS].map((t, i) => <span key={i}>⚠ {t}</span>)}</div>
    </div>
  )
}
