// Builds data/dataset.csv (url,label,source) from the raw lists in data/raw.
//  - legitimate: real top domains (OpenDNS top list) turned into normal-looking URLs
//  - phishing:   300 REAL phishing URLs (OpenPhish feed) + generated look-alike phishing URLs
import fs from 'fs'
let s = 42
const rnd = () => { s = (s * 1664525 + 1013904223) % 4294967296; return s / 4294967296 }
const pick = (a) => a[Math.floor(rnd() * a.length)]
const WORDS = ['about', 'products', 'docs', 'blog', 'news', 'help', 'contact', 'careers', 'search', 'pricing', 'learn', 'store', 'support', 'download']
const BRANDS = ['paypal', 'sbi', 'hdfc', 'amazon', 'google', 'apple', 'netflix', 'microsoft', 'icici', 'flipkart']
const BAIT = ['login', 'verify', 'secure', 'account', 'update', 'confirm', 'signin', 'password']
const TLDS = ['xyz', 'top', 'tk', 'click', 'icu', 'work', 'ml', 'com', 'net']
const HOSTS = ['pages.dev', 'vercel.app', 'weebly.com', 'netlify.app', 'web.app', 'blogspot.com']
const num = (n) => Math.floor(rnd() * n)

function legit(domain) {
  // about 10% of normal sites also live on free hosting platforms, so the model does not learn "free host = phishing" blindly
  if (rnd() < 0.1) return `https://${pick(WORDS)}-${pick(WORDS)}.${pick(HOSTS)}/${rnd() < 0.5 ? '' : pick(WORDS)}`
  const www = rnd() < 0.6 && domain.split('.').length < 3 ? 'www.' : ''
  let path = ''
  if (rnd() < 0.55) path = '/' + Array.from({ length: 1 + num(3) }, () => pick(WORDS)).join('/')
  if (rnd() < 0.1) path = '/' + pick(['account/login', 'signin', 'secure/update', 'login'])
  if (rnd() < 0.1) path += '?id=' + num(99999)
  return `${rnd() < 0.9 ? 'https' : 'http'}://${www}${domain}${path || '/'}`
}
function phish() {
  const b = pick(BRANDS), k = pick(BAIT), t = pick(TLDS), sc = rnd() < 0.6 ? 'http' : 'https'
  switch (num(7)) {
    case 0: return `http://${num(250) + 1}.${num(250)}.${num(250)}.${num(250) + 1}/${b}/${k}.php`
    case 1: return `${sc}://${b}.${k}.${pick(BAIT)}-${b}.${t}/${k}?id=${num(99999)}`
    case 2: return `${sc}://${b}-${k}-${pick(BAIT)}-${num(999)}.${t}/${k}/index.html`
    case 3: return `${sc}://www.google.com@${b}-${k}.${t}/${k}`
    case 4: return `${sc}://${pick(['bit.ly', 'tinyurl.com', 'cutt.ly'])}/${Math.random().toString(36).slice(2, 8)}`
    case 5: return `${sc}://${b}-${pick(BAIT)}-${num(99)}.${pick(HOSTS)}/${k}`
    default: return `${sc}://${k}.${b}.com.${pick(BAIT)}.${t}/${pick(BAIT)}/${b}`
  }
}
const lines = (f) => fs.readFileSync(f, 'utf8').split('\n').map((x) => x.trim()).filter(Boolean)
const domains = lines('data/raw/top-domains.txt').filter((d) => d.includes('.')).slice(0, 8000)
const real = lines('data/raw/openphish.txt').filter((u) => /^https?:\/\//.test(u))
const rows = ['url,label,source']
real.forEach((u) => rows.push(`${u.replace(/,/g, '%2C')},1,real`))
for (let i = 0; i < 1700; i++) rows.push(`${phish()},1,generated`)
for (let i = 0; i < real.length + 1700; i++) rows.push(`${legit(pick(domains))},0,real-domain`)
fs.writeFileSync('data/dataset.csv', rows.join('\n'))
console.log(`dataset.csv written: ${rows.length - 1} rows (${real.length} real phishing URLs)`)
