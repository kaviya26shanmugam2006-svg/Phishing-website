// ============================================================
// FEATURE EXTRACTION
// A machine learning model only understands numbers, so this file
// turns a URL (text) into 16 numbers ("features") that describe it.
// It is used both by the website and by the training scripts.
// ============================================================

export const FEATURE_NAMES = [
  'url_length', 'dots', 'hyphens', 'has_at', 'is_ip', 'is_https', 'subdomains', 'digit_ratio',
  'keyword_hits', 'is_shortener', 'path_length', 'double_slash', 'punycode', 'bad_tld', 'host_length', 'brand_fake',
  'free_host', 'host_digits', 'encoded_chars',
]

const SHORTENERS = ['bit.ly', 'tinyurl.com', 'goo.gl', 't.co', 'ow.ly', 'is.gd', 'cutt.ly', 'rb.gy']
export const KEYWORDS = ['login', 'verify', 'secure', 'account', 'update', 'bank', 'confirm', 'signin', 'password', 'wallet', 'bonus', 'free']
const BAD_TLDS = ['xyz', 'top', 'tk', 'ml', 'ga', 'cf', 'gq', 'click', 'work', 'icu', 'support', 'zip']
// Free website platforms. Real phishing pages are very often hosted here (found by studying real phishing URLs).
const FREE_HOSTS = ['pages.dev', 'vercel.app', 'netlify.app', 'blogspot.com', 'github.io', 'workers.dev', 'weebly.com', 'amplify.app', 'web.app', 'firebaseapp.com', 'bolt.host', 'wixsite.com', 'godaddysites.com', 'webflow.io']
const BRANDS = ['paypal', 'google', 'amazon', 'apple', 'microsoft', 'netflix', 'facebook', 'instagram', 'whatsapp', 'sbi', 'hdfc', 'icici', 'flipkart', 'paytm', 'irctc', 'gmail']

// Adds http:// when the user forgets the scheme.
export function normalise(raw) {
  const u = raw.trim()
  return /^[a-z][a-z0-9+.-]*:\/\//i.test(u) ? u : 'http://' + u
}

// "login.paypal.co.uk" -> "paypal" (the real name of the site)
function realDomainLabel(parts) {
  const n = parts.length
  const twoPartTld = n >= 3 && ['co', 'com', 'org', 'gov', 'ac', 'net'].includes(parts[n - 2]) && parts[n - 1].length === 2
  return parts.slice(twoPartTld ? -3 : -2)[0] || ''
}

// Main function: URL text -> object of feature values. Throws if the URL is invalid.
export function extractFeatures(raw) {
  const url = normalise(raw)
  const p = new URL(url)
  const host = p.hostname.toLowerCase()
  const parts = host.split('.')
  const low = url.toLowerCase()
  const path = p.pathname + p.search
  return {
    url_length: Math.min(url.length, 300),
    dots: (url.match(/\./g) || []).length,
    hyphens: (host.match(/-/g) || []).length,
    has_at: +url.includes('@'),
    is_ip: +(/^\d{1,3}(\.\d{1,3}){3}$/.test(host) || host.includes(':')),
    is_https: +(p.protocol === 'https:'),
    subdomains: /^\d{1,3}(\.\d{1,3}){3}$/.test(host) ? 0 : Math.max(parts.length - 2, 0), // an IP address has no subdomains
    digit_ratio: (url.match(/\d/g) || []).length / url.length,
    keyword_hits: KEYWORDS.filter((k) => low.includes(k)).length,
    is_shortener: +SHORTENERS.includes(host),
    path_length: Math.min(path.length, 200),
    double_slash: +url.split('://')[1].includes('//'),
    punycode: +host.includes('xn--'),
    bad_tld: +BAD_TLDS.includes(parts[parts.length - 1]),
    host_length: Math.min(host.length, 100),
    // Brand name appears in the domain, but the real site name is something else (e.g. paypal.secure-login.xyz)
    free_host: +FREE_HOSTS.some((h) => host.endsWith('.' + h)),
    host_digits: Math.min((host.match(/\d/g) || []).length, 20),
    encoded_chars: Math.min((url.match(/%[0-9a-f]{2}/gi) || []).length, 10),
    brand_fake: +BRANDS.some((b) => host.split(/[.-]/).includes(b) && realDomainLabel(parts) !== b),
  }
}

export const toVector = (f) => FEATURE_NAMES.map((n) => f[n])

// ---------- Red flags: plain-English reasons shown to the user ----------
const RULES = [
  ['has_at', (v) => v >= 1, 'Contains an @ symbol, which can hide the real destination'],
  ['is_ip', (v) => v >= 1, 'Uses a raw IP address instead of a domain name'],
  ['is_https', (v) => v < 1, 'Does not use HTTPS encryption'],
  ['subdomains', (v) => v >= 3, 'Has many subdomains, a common way to imitate brands'],
  ['hyphens', (v) => v >= 3, 'Domain contains many hyphens'],
  ['keyword_hits', (v) => v >= 2, 'Contains several bait words such as login, verify or secure'],
  ['is_shortener', (v) => v >= 1, 'Uses a URL shortener that hides the destination'],
  ['url_length', (v) => v > 75, 'Unusually long URL'],
  ['digit_ratio', (v) => v > 0.2, 'Contains an unusually high number of digits'],
  ['punycode', (v) => v >= 1, 'Uses punycode, which can disguise look-alike characters'],
  ['bad_tld', (v) => v >= 1, 'Ends with a domain extension often abused by phishing sites'],
  ['brand_fake', (v) => v >= 1, 'Pretends to be a well-known brand, but the real domain belongs to someone else'],
  ['free_host', (v) => v >= 1, 'Hosted on a free website platform (like pages.dev or vercel.app) that scammers often abuse'],
  ['double_slash', (v) => v >= 1, 'Has a hidden redirect pattern (//) inside the path'],
]
export const redFlags = (f) => RULES.filter(([k, test]) => test(f[k])).map((r) => r[2])

// ---------- Explanations for the six tiles ("What do these numbers mean?") ----------
// Every text is written for the URL that was checked, so it changes with each result.
export function explain(f, url) {
  let host = ''
  try { host = new URL(normalise(url)).hostname } catch { /* ignore */ }
  const found = KEYWORDS.filter((k) => url.toLowerCase().includes(k))
  const pct = Math.round(f.digit_ratio * 100)
  const pl = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`
  return [
    { term: 'Length', value: `${f.url_length} characters`, status: f.url_length > 75 ? 'bad' : 'ok',
      text: f.url_length > 75
        ? `This link is ${f.url_length} characters long, over our warning level of 75. Long links can bury the real domain so you do not notice it.`
        : `${f.url_length} characters is a normal length. Phishing links are often over 75 characters so the real domain gets lost in the noise.` },
    { term: 'HTTPS', value: f.is_https ? 'Uses HTTPS' : 'No HTTPS', status: f.is_https ? 'ok' : 'bad',
      text: f.is_https
        ? 'This link starts with https://, so the connection is encrypted. That is good, but scammers can get HTTPS too, so a padlock alone never proves a site is safe.'
        : 'This link starts with http://, so the connection is not encrypted and anything you type could be read on the way. Real banks and shops use https://.' },
    { term: 'Subdomains', value: pl(f.subdomains, 'subdomain'), status: f.subdomains >= 3 ? 'bad' : 'ok',
      text: f.subdomains >= 3
        ? `${host} has ${f.subdomains} subdomains stacked before the main domain. Fake sites do this to imitate a brand, like login.secure.brand.example.com.`
        : f.subdomains === 0
          ? (f.is_ip ? `${host} is a raw IP address, not a domain name, so there are no subdomains. That is itself unusual for a real website.` : `No subdomains: ${host} is just the main domain, the simplest and most common shape.`)
          : `${pl(f.subdomains, 'subdomain')} in ${host} is common on real sites (like mail.google.com). It becomes a red flag at 3 or more.` },
    { term: 'Hyphens', value: pl(f.hyphens, 'hyphen'), status: f.hyphens >= 3 ? 'bad' : 'ok',
      text: f.hyphens >= 3
        ? `The domain ${host} has ${f.hyphens} hyphens. Attackers chain trusted words together with dashes to look official.`
        : f.hyphens === 0
          ? `No hyphens in ${host}, which is typical of real brand domains.`
          : `${pl(f.hyphens, 'hyphen')} in ${host} is below our warning level of 3, but read the words around the dashes carefully.` },
    { term: 'Bait words', value: pl(f.keyword_hits, 'word'), status: f.keyword_hits >= 2 ? 'bad' : f.keyword_hits ? 'warn' : 'ok',
      text: f.keyword_hits >= 2
        ? `Found: ${found.join(', ')}. Pressure words like these push you to act fast and type in your details.`
        : f.keyword_hits === 1
          ? `Found: ${found[0]}. One word on its own is common on real sites, but watch for more.`
          : 'No pressure words like login, verify, secure or update found in this link.' },
    { term: 'Digits', value: `${pct}% numbers`, status: f.digit_ratio > 0.2 ? 'bad' : 'ok',
      text: f.digit_ratio > 0.2
        ? `${pct}% of this link is numbers, which is high. Random numbers and IP-style addresses are common in throwaway phishing links.`
        : pct === 0
          ? 'No numbers in the link, which is typical of normal sites.'
          : `${pct}% numbers is within the normal range. The warning level is over 20%.` },
  ]
}
