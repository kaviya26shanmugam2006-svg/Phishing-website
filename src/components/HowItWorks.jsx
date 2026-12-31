// "How PhishGuard works" step cards + "Good to know" questions (also used for SEO).
const STEPS = [
  ['Paste a link', 'Copy any web address from an email, SMS or chat and paste it in the box. Nothing is opened or visited.'],
  ['We read the link', 'PhishGuard measures 19 signals in the URL: length, subdomains, hyphens, HTTPS, bait words, free hosting and more.'],
  ['The model scores it', 'A logistic regression model, trained on real and generated URLs, turns the signals into a 0 to 100% risk score.'],
  ['You get the verdict', 'A Legitimate or Phishing result, plus every red flag explained in plain English and what to do next.'],
]
const QA = [
  ['What is a phishing website?', 'A phishing website imitates a trusted site such as a bank, a shop or a social network to trick you into entering passwords, card numbers or other private details.'],
  ['How does PhishGuard detect phishing links?', 'It reads the structure of the URL and measures features such as length, subdomains, hyphens, HTTPS, raw IP addresses, the @ symbol, shortened links and bait words. A machine learning model turns these signals into a risk score.'],
  ['Is a Legitimate result a guarantee that a site is safe?', 'No. PhishGuard gives a risk estimate based on the link itself. New or well-disguised sites can be missed, so always check the sender and never enter passwords from a link you were not expecting.'],
  ['Does PhishGuard store the links I check?', 'Everything stays in your browser. Your scan history is saved on your own device only, and nothing is sent to a server.'],
]

export default function HowItWorks() {
  return (
    <section className="how" aria-labelledby="howh">
      <h2 id="howh">How PhishGuard works</h2>
      <ol className="flow">
        {STEPS.map(([t, d], i) => <li key={t}><span className="sn">{i + 1}</span><h3>{t}</h3><p>{d}</p></li>)}
      </ol>
      <h2 className="gk">Good to know</h2>
      <div className="qa">{QA.map(([q, a]) => <div className="qc" key={q}><h3>{q}</h3><p>{a}</p></div>)}</div>
    </section>
  )
}
