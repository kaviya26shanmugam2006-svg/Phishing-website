import { useEffect, useState } from 'react'

// Animates a number from 0 up to "value" (used for the risk percentage).
export default function useCountUp(value, ms = 900) {
  const [n, setN] = useState(0)
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion:reduce)').matches) { setN(value); return }
    let raf
    const t0 = performance.now()
    const step = (t) => {
      const k = Math.min((t - t0) / ms, 1)
      setN(Math.round(value * (1 - (1 - k) ** 3) * 10) / 10)
      if (k < 1) raf = requestAnimationFrame(step)
    }
    raf = requestAnimationFrame(step)
    return () => cancelAnimationFrame(raf)
  }, [value, ms])
  return n
}
