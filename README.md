# PhishGuard: AI Phishing Link Checker (React + Vite)

Paste a link, get **Legitimate or Phishing**, a risk score and a plain-English reason for every red flag.
The AI is a real machine learning model (logistic regression, written from scratch in `src/ml/logistic.js`)
that runs **inside the browser**. No backend, no database, no API keys.

## Run it
1. Install Node.js 18+ (https://nodejs.org)
2. Open this folder in VS Code, then in the terminal:
```
npm install
npm run dev
```
3. Open the address it prints (usually http://localhost:5173)

Build for hosting: `npm run build` (output in `dist/`, upload to Netlify or Vercel).

## How the AI works (for your viva)
1. `src/ml/features.js` turns a URL into 19 numbers (length, subdomains, hyphens, HTTPS, @ symbol, IP address, bait words, free hosting, brand impersonation, ...).
2. `src/ml/logistic.js` learns a weight for each number from labelled examples (1 = phishing, 0 = legitimate) using gradient descent.
3. For a new link: risk = sigmoid(sum of weight x feature + bias). 50% or more = Phishing.
4. The result screen shows the red flags (`redFlags`) and per-link explanations (`explain`) from `features.js`.

## Folder map
```
index.html              page shell + SEO tags (title, description, Open Graph, JSON-LD)
public/                 robots.txt, sitemap.xml
data/raw/               raw lists: real phishing URLs (OpenPhish) and top domains (OpenDNS)
data/dataset.csv        the training dataset built from the raw lists
scripts/build-dataset.mjs   builds dataset.csv         ->  npm run dataset
scripts/train.mjs           trains + saves the model   ->  npm run train
src/main.jsx            starts React
src/App.jsx             navbar + footer + shared data (model, history)
src/styles/app.css      all the design (dark/light theme, animations)
src/styles/print.css    the clean one-page layout used by "Save report as PDF"
src/ml/                 features.js, logistic.js (the AI), model.js (load + predict), pretrained.json (the trained model)
src/hooks/              useHash (tabs/routing), useTheme, useHistory (saved in browser), useCountUp
src/components/         Navbar, Radar, Ticker, HowItWorks, ResultCard
src/pages/              CheckPage, DashboardPage, BulkPage, HistoryPage
```

## How the bundled model was built (offline, not part of the website)
`npm run dataset` builds `data/dataset.csv` from the raw lists in `data/raw/`, and `npm run train` trains the model and saves `src/ml/pretrained.json`.
To use a bigger dataset, replace `data/dataset.csv` (header `url,label,source`; label 1 = phishing, 0 = legitimate) and run `npm run train` again. Good free sources: Kaggle "Phishing Site URLs", PhishTank, OpenPhish.

## Save a report as PDF
Click **Save report as PDF** on a result (or on the Bulk check page), then choose **Save as PDF** as the destination in the print window.
Only the report is printed (no menus or buttons), always in a clean light theme, on one A4 page.

## Honest accuracy note
The bundled model was trained on 4,000 URLs: 300 real phishing URLs (OpenPhish), real top domains for the legitimate side, and generated phishing-style URLs.
It scores about 95% on the mixed test set, but only about 63% on real phishing URLs it had never seen, because real phishing often hides on free hosting with normal-looking names.
A URL alone cannot catch everything. Train on a bigger real dataset to improve it, and mention this limit in your viva.

## SEO checklist before you publish
- Replace `https://your-domain.com` in `index.html`, `public/robots.txt` and `public/sitemap.xml` with your real address.
- Add a share image (1200x630) and an `og:image` meta tag.
