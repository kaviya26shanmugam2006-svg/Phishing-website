// Trains the model on data/dataset.csv and saves it to src/ml/pretrained.json
// Run with:  npm run train
import fs from 'fs'
import { extractFeatures, toVector } from '../src/ml/features.js'
import { trainLogistic, evaluate, splitIndices } from '../src/ml/logistic.js'

const lines = fs.readFileSync('data/dataset.csv', 'utf8').split('\n').slice(1)
const rows = []
for (const l of lines) {
  const [url, label, source] = l.split(',')
  try { rows.push({ vec: toVector(extractFeatures(url)), y: +label, source }) } catch { /* skip invalid URL */ }
}
const { train, test } = splitIndices(rows.length, 0.2, 7)
const pick = (ids) => ({ X: ids.map((i) => rows[i].vec), y: ids.map((i) => rows[i].y) })
// Real phishing URLs are rare in the data, so we show them to the model 4 times ("oversampling") during training only.
const trainIds = train.flatMap((i) => (rows[i].source === 'real' ? [i, i, i, i] : [i]))
const tr = pick(trainIds), te = pick(test)
console.log(`Training on ${tr.y.length} URLs, testing on ${te.y.length}...`)
const model = await trainLogistic(tr.X, tr.y, { epochs: 600, lr: 0.3 })
const metrics = evaluate(model, te.X, te.y)
// Extra honest check: only the REAL phishing URLs that were held out for testing
const realIds = test.filter((i) => rows[i].source === 'real')
const realTest = realIds.length ? { urls: realIds.length, recall: evaluate(model, realIds.map((i) => rows[i].vec), realIds.map((i) => rows[i].y)).recall } : null
console.log('Test metrics:', metrics, '\nReal phishing URLs held out:', realTest)
const out = { ...model, meta: { algorithm: 'Logistic Regression', trainedOn: 'data/dataset.csv (OpenPhish real URLs + OpenDNS top domains + generated URLs)',
  samples: rows.length, metrics: { accuracy: metrics.accuracy, precision: metrics.precision, recall: metrics.recall, f1: metrics.f1 },
  confusion: metrics.confusion, realTest, trainedAt: new Date().toISOString().slice(0, 10) } }
fs.writeFileSync('src/ml/pretrained.json', JSON.stringify(out))
console.log('Saved src/ml/pretrained.json')
