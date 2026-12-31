// ============================================================
// LOGISTIC REGRESSION: the machine learning algorithm, written from scratch.
// Idea: give every feature a weight. risk = sigmoid(sum(weight * feature) + bias).
// Training = repeatedly nudging the weights (gradient descent) until the
// predictions match the labelled examples (1 = phishing, 0 = legitimate).
// ============================================================

const sigmoid = (z) => 1 / (1 + Math.exp(-z))
const tick = () => new Promise((r) => setTimeout(r)) // lets the page redraw while training

// Make every feature use a similar scale (mean 0, spread 1) so training is stable.
function fitScaler(X) {
  const d = X[0].length
  const mean = new Array(d).fill(0)
  const std = new Array(d).fill(0)
  X.forEach((r) => r.forEach((v, j) => { mean[j] += v / X.length }))
  X.forEach((r) => r.forEach((v, j) => { std[j] += (v - mean[j]) ** 2 / X.length }))
  return { mean, std: std.map((s) => Math.sqrt(s) || 1) }
}

export async function trainLogistic(X, y, { epochs = 500, lr = 0.3, l2 = 0.001, onProgress } = {}) {
  const { mean, std } = fitScaler(X)
  const Z = X.map((r) => r.map((v, j) => (v - mean[j]) / std[j]))
  const n = Z.length, d = Z[0].length
  let w = new Array(d).fill(0), b = 0
  const losses = []
  for (let e = 0; e < epochs; e++) {
    const gw = new Array(d).fill(0)
    let gb = 0, loss = 0
    for (let i = 0; i < n; i++) {
      let z = b
      for (let j = 0; j < d; j++) z += w[j] * Z[i][j]
      const p = sigmoid(z)
      const err = p - y[i]
      for (let j = 0; j < d; j++) gw[j] += err * Z[i][j]
      gb += err
      loss -= y[i] * Math.log(p + 1e-12) + (1 - y[i]) * Math.log(1 - p + 1e-12)
    }
    for (let j = 0; j < d; j++) w[j] -= lr * (gw[j] / n + l2 * w[j])
    b -= lr * (gb / n)
    if (e % 10 === 0 || e === epochs - 1) {
      losses.push(+(loss / n).toFixed(5))
      if (onProgress) { onProgress(e + 1, epochs, loss / n); await tick() }
    }
  }
  return { weights: w, bias: b, mean, std, losses }
}

// Probability (0 to 1) that the feature vector is phishing.
export function predictProb(model, vec) {
  let z = model.bias
  for (let j = 0; j < vec.length; j++) z += model.weights[j] * ((vec[j] - model.mean[j]) / model.std[j])
  return sigmoid(z)
}

// Measure how good the model is on data it has NOT seen during training.
export function evaluate(model, X, y) {
  let tp = 0, fp = 0, tn = 0, fn = 0
  X.forEach((v, i) => {
    const pred = predictProb(model, v) >= 0.5 ? 1 : 0
    if (pred && y[i]) tp++; else if (pred && !y[i]) fp++; else if (!pred && !y[i]) tn++; else fn++
  })
  const r = (x) => +x.toFixed(4)
  const precision = tp / (tp + fp || 1), recall = tp / (tp + fn || 1)
  return { accuracy: r((tp + tn) / X.length), precision: r(precision), recall: r(recall),
    f1: r((2 * precision * recall) / (precision + recall || 1)), confusion: { tp, fp, tn, fn } }
}

// Shuffle (with a fixed seed so results repeat) and split into train / test parts.
export function splitIndices(n, testRatio = 0.2, seed = 7) {
  let s = seed
  const rnd = () => { s = (s * 1664525 + 1013904223) % 4294967296; return s / 4294967296 }
  const idx = Array.from({ length: n }, (_, i) => i)
  for (let i = n - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [idx[i], idx[j]] = [idx[j], idx[i]] }
  const cut = Math.round(n * (1 - testRatio))
  return { train: idx.slice(0, cut), test: idx.slice(cut) }
}
