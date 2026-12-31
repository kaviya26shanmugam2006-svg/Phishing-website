// Uses the bundled trained model and turns a URL into a result the screens can show.
import pretrained from './pretrained.json'
import { extractFeatures, toVector, redFlags } from './features.js'
import { predictProb } from './logistic.js'

// The model is bundled with the project (trained offline with scripts/train.mjs).
export const loadModel = () => pretrained

// URL text -> { risk (0-100), bad (true/false), flags, f (features) }. Throws on an invalid URL.
export function analyse(url, model) {
  const f = extractFeatures(url)
  const risk = Math.round(predictProb(model, toVector(f)) * 1000) / 10
  return { url, risk, bad: risk >= 50, flags: redFlags(f), f }
}
