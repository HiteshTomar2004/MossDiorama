import React, { useEffect, useRef } from 'react'

/**
 * AsciiDonut Component
 * Renders Andy Sloane's 3D rotating ASCII donut (donut.c)
 * Optimized for ~30 FPS directly updating a <pre> element with zero React re-renders.
 * Automatically softens (blurs & dims) when scrolling past the hero so long-form
 * reading sections like Experience remain clean and legible.
 */
export const AsciiDonut = ({ isLight = false }) => {
  const wrapRef = useRef(null)
  const preRef = useRef(null)
  const mouseRef = useRef({ x: 0, y: 0, targetX: 0, targetY: 0 })

  useEffect(() => {
    const cols = 130
    const rows = 52
    const b = new Array(cols * rows)
    const z = new Float32Array(cols * rows)
    const chars = '.,-~:;=!*#$@'

    let A = 0.5
    let B = 0.5
    let animationFrameId
    let lastTime = 0
    const frameInterval = 1000 / 30

    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches

    const handleMouseMove = (e) => {
      if (reducedMotion) return
      const normX = (e.clientX / window.innerWidth) * 2 - 1
      const normY = (e.clientY / window.innerHeight) * 2 - 1
      mouseRef.current.targetX = normX * 0.4
      mouseRef.current.targetY = normY * 0.4
    }

    const updateScrollBackdrop = () => {
      if (!wrapRef.current) return
      const y = window.scrollY || 0
      // Full crisp presence on hero (0-140px), gently softens & blurs slightly from 140px -> 560px
      // while remaining clearly visible behind reading sections
      const t = Math.min(1, Math.max(0, (y - 140) / 420))
      const blurPx = (t * 1.5).toFixed(2)
      const opacity = (1 - t * 0.42).toFixed(3)
      wrapRef.current.style.filter = t > 0.01 ? `blur(${blurPx}px)` : 'none'
      wrapRef.current.style.opacity = opacity
    }

    window.addEventListener('mousemove', handleMouseMove, { passive: true })
    window.addEventListener('scroll', updateScrollBackdrop, { passive: true })
    updateScrollBackdrop()

    const renderFrame = (time) => {
      if (!reducedMotion) {
        animationFrameId = requestAnimationFrame(renderFrame)
      }

      if (time - lastTime < frameInterval && !reducedMotion) return
      lastTime = time

      mouseRef.current.x += (mouseRef.current.targetX - mouseRef.current.x) * 0.05
      mouseRef.current.y += (mouseRef.current.targetY - mouseRef.current.y) * 0.05

      if (!reducedMotion) {
        A += 0.035
        B += 0.018
      }

      const curA = A + mouseRef.current.y
      const curB = B + mouseRef.current.x

      b.fill(' ')
      z.fill(0)

      const sinA = Math.sin(curA), cosA = Math.cos(curA)
      const sinB = Math.sin(curB), cosB = Math.cos(curB)

      const xOffset = cols / 2
      const yOffset = rows / 2
      const xMult = cols * 0.6
      const yMult = rows * 0.72

      for (let j = 0; j < 6.28; j += 0.05) {
        const cosJ = Math.cos(j), sinJ = Math.sin(j)
        for (let i = 0; i < 6.28; i += 0.018) {
          const sinI = Math.sin(i), cosI = Math.cos(i)
          const h = cosJ + 2
          const D = 1 / (sinI * h * sinA + sinJ * cosA + 5)
          const t = sinI * h * cosA - sinJ * sinA

          const x = Math.floor(xOffset + xMult * D * (cosI * h * cosB - t * sinB))
          const y = Math.floor(yOffset + yMult * D * (cosI * h * sinB + t * cosB))
          const o = x + cols * y
          const N = Math.floor(
            8 * ((sinJ * sinA - sinI * cosJ * cosA) * cosB - sinI * cosJ * sinA - sinJ * cosA - cosI * cosJ * sinB)
          )

          if (y >= 0 && y < rows && x >= 0 && x < cols && D > z[o]) {
            z[o] = D
            b[o] = chars[N > 0 ? (N < 12 ? N : 11) : 0]
          }
        }
      }

      let frameStr = ''
      for (let r = 0; r < rows; r++) {
        frameStr += b.slice(r * cols, (r + 1) * cols).join('') + '\n'
      }

      if (preRef.current) {
        preRef.current.textContent = frameStr
      }
    }

    renderFrame(performance.now())

    const handleVisibilityChange = () => {
      if (reducedMotion) return
      if (document.hidden) {
        cancelAnimationFrame(animationFrameId)
      } else {
        lastTime = performance.now()
        animationFrameId = requestAnimationFrame(renderFrame)
      }
    }

    document.addEventListener('visibilitychange', handleVisibilityChange)

    return () => {
      cancelAnimationFrame(animationFrameId)
      window.removeEventListener('mousemove', handleMouseMove)
      window.removeEventListener('scroll', updateScrollBackdrop)
      document.removeEventListener('visibilitychange', handleVisibilityChange)
    }
  }, [])

  return (
    <div
      ref={wrapRef}
      className="fixed inset-0 z-0 flex items-center justify-center pointer-events-none select-none overflow-hidden will-change-[filter,opacity]"
      aria-hidden="true"
    >
      <pre
        ref={preRef}
        className={`font-mono transition-colors duration-300 ${
          isLight
            ? 'text-neutral-900/[0.22] font-semibold'
            : 'text-[#d4a373]/[0.11]'
        }`}
        style={{
          fontFamily: '"JetBrains Mono", "Courier New", monospace',
          fontSize: 'clamp(9px, 1.15vw, 16px)',
          lineHeight: '0.78',
          letterSpacing: '-0.04em',
        }}
      />
    </div>
  )
}
