import { useEffect, useRef } from 'react'
import { usePortfolioStore } from '../../store/usePortfolioStore'

// ASCII torus projection adapted from Andy Sloane's donut.c. The clouds
// share a point table, depth buffer and clock, with different viewing angles.
const cols = 78
const rows = 37
const shades = '.,-~:;=!*#$@'
const circle = steps => Array.from({ length: steps }, (_, i) => {
  const angle = Math.PI * 2 * i / steps
  return [Math.cos(angle), Math.sin(angle)]
})
const rim = circle(152)
const tube = circle(66)

export function AsciiDonut() {
  const sky = useRef(null)
  const paused = usePortfolioStore(s => s.is3DMode)

  useEffect(() => {
    if (paused) return
    const container = sky.current
    const clouds = [...container.children]
    const depth = new Float32Array(rows * cols)
    const letters = new Array(rows * (cols + 1))
    const motion = matchMedia('(prefers-reduced-motion: reduce)')
    let frame
    let last = 0
    let elapsed = 0
    let visible = false
    let tilt = 0
    let target = 0

    function draw(node, a, b) {
      const ca = Math.cos(a), sa = Math.sin(a)
      const cb = Math.cos(b), sb = Math.sin(b)
      letters.fill(' ')
      depth.fill(0)
      for (let y = 0; y < rows - 1; y++) letters[(y + 1) * (cols + 1) - 1] = '\n'

      for (const [cj, sj] of tube) {
        const radius = cj + 2
        for (const [ci, si] of rim) {
          const d = 1 / (si * radius * sa + sj * ca + 5)
          const t = si * radius * ca - sj * sa
          const x = Math.floor(cols / 2 + 50 * d * (ci * radius * cb - t * sb))
          const y = Math.floor(rows / 2 + 24 * d * (ci * radius * sb + t * cb))
          const index = x + y * cols
          if (d <= depth[index]) continue
          depth[index] = d
          const light = (sj * sa - si * cj * ca) * cb - si * cj * sa - sj * ca - ci * cj * sb
          letters[index + y] = shades[Math.max(0, Math.min(11, Math.floor(8 * light)))]
        }
      }
      node.textContent = letters.join('')
    }

    function paint() {
      clouds.forEach((node, i) => {
        const a = .52 + Math.sin(elapsed * .75 + i * 2) * .45 + tilt
        draw(node, a, elapsed * (i === 1 ? -.42 : .38) + i * 3 + .3)
      })
    }

    function tick(time) {
      frame = requestAnimationFrame(tick)
      if (time - last < 50) return
      elapsed += Math.min(100, time - last) / 1000
      last = time
      tilt += (target - tilt) * .13
      paint()
    }

    function steer(e) {
      target = (e.clientY / innerHeight - .5) * .42
    }

    function sync() {
      cancelAnimationFrame(frame)
      window.removeEventListener('pointermove', steer)
      container.classList.toggle('resting', !visible || document.hidden)
      if (!visible || document.hidden || motion.matches) return
      last = performance.now()
      window.addEventListener('pointermove', steer, { passive: true })
      frame = requestAnimationFrame(tick)
    }

    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.intersectionRatio >= .01
      sync()
    }, { threshold: .01 })
    observer.observe(container)
    document.addEventListener('visibilitychange', sync)
    motion.addEventListener('change', sync)
    paint()
    return () => {
      observer.disconnect()
      cancelAnimationFrame(frame)
      window.removeEventListener('pointermove', steer)
      document.removeEventListener('visibilitychange', sync)
      motion.removeEventListener('change', sync)
    }
  }, [paused])

  return (
    <div className="clouds" ref={sky} aria-hidden="true">
      <pre/><pre/><pre/>
    </div>
  )
}
