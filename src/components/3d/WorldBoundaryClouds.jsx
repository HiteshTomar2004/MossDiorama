import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { PLAY_RADIUS } from '../../utils/worldBounds'

const ARC_COUNT = 12
const DEPTH = 72
const SEGMENTS = 360

// Paint one seamless arc. The top of the canvas is the meadow side of the bank.
function paintCloudBank() {
  const canvas = document.createElement('canvas')
  const size = 1024
  canvas.width = canvas.height = size
  const ctx = canvas.getContext('2d')
  let seed = 7719
  const random = () => {
    seed = (seed * 9301 + 49297) % 233280
    return seed / 233280
  }

  const base = ctx.createLinearGradient(0, 0, 0, size)
  base.addColorStop(0, 'rgba(79,94,117,0)')
  base.addColorStop(0.065, '#697b96')
  base.addColorStop(0.24, '#8595ae')
  base.addColorStop(0.6, '#c3c8cf')
  base.addColorStop(1, '#e6dfd1')
  ctx.fillStyle = base
  ctx.fillRect(0, 0, size, size)

  function puff(x, y, radius, shade, tilt, aspect) {
    ctx.save()
    ctx.translate(x, y)
    ctx.rotate(tilt)
    ctx.scale(radius, radius * aspect)
    function lobe(cx, cy, r, color) {
      const wash = ctx.createRadialGradient(cx, cy, 0, cx, cy, r)
      wash.addColorStop(0, color)
      wash.addColorStop(0.56, color + 'c0')
      wash.addColorStop(1, color + '00')
      ctx.fillStyle = wash
      ctx.fillRect(cx - r, cy - r, r * 2, r * 2)
    }
    lobe(0, 0, 1, shade)
    lobe(0.38, -0.05, 0.62, '#a0afc6')
    lobe(-0.06, -0.26, 0.70, '#cfd8e5')
    lobe(-0.48, -0.08, 0.49, '#c0cde0')
    ctx.restore()
  }

  function row(count, start, radius, shade) {
    for (let i = 0; i < count; i++) {
      const x = (i + random()) * size / count
      const r = radius * (0.62 + random() * 0.85)
      const tilt = (random() - 0.5) * 0.85
      const aspect = 0.53 + random() * 0.45
      const y = start + r * (aspect + random() * 0.55 + 0.05)
      ctx.globalAlpha = 0.62 + random() * 0.38
      puff(x, y, r, shade, tilt, aspect)
      if (x < r) puff(x + size, y, r, shade, tilt, aspect)
      if (x + r > size) puff(x - size, y, r, shade, tilt, aspect)
    }
  }
  row(10, 290, 160, '#a3aec1')
  row(14, 137, 110, '#7586a2')
  row(18, 61, 82, '#637591')
  row(23, 14, 58, '#536781')
  row(32, 4, 32, '#7889a1')

  // Fade the nearest wisps to transparent, even where rotated puffs touch the seam.
  ctx.globalAlpha = 1
  ctx.globalCompositeOperation = 'destination-in'
  const fade = ctx.createLinearGradient(0, 0, 0, 18)
  fade.addColorStop(0, 'transparent')
  fade.addColorStop(1, '#fff')
  ctx.fillStyle = fade
  ctx.fillRect(0, 0, size, size)

  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.wrapS = THREE.RepeatWrapping
  texture.repeat.x = ARC_COUNT
  return texture
}

// Rise from the ground beyond the walkable circle. Orbiting the camera cannot
// move the clouds across the cat or expose a strip of bare ground behind them.
function createCloudRing() {
  const geometry = new THREE.RingGeometry(PLAY_RADIUS, PLAY_RADIUS + DEPTH, SEGMENTS, 24)
  const { position, uv } = geometry.attributes
  for (let i = 0; i < position.count; i++) {
    const x = position.getX(i)
    const z = position.getY(i)
    const angle = Math.atan2(z, x)
    const depth = Math.hypot(x, z) - PLAY_RADIUS
    const rise = 1 - Math.exp(-depth / 12)
    const billow = Math.sin(17 * angle) + 0.6 * Math.cos(39 * angle)
    position.setZ(i, 0.04 + rise * (6 + billow))
    const arc = (i % (SEGMENTS + 1)) / SEGMENTS
    uv.setXY(i, arc + 0.003 * Math.sin(angle * 13), 1 - depth / DEPTH)
  }
  geometry.computeBoundingSphere()
  return geometry
}

export function WorldBoundaryClouds() {
  const bank = useRef(null)
  const texture = useMemo(() => paintCloudBank(), [])
  const ring = useMemo(() => createCloudRing(), [])
  useEffect(() => () => {
    texture.dispose()
    ring.dispose()
  }, [texture, ring])
  useFrame(({ clock, camera }) => {
    // Keep foreground clouds below the sight line when orbiting close to the ground.
    const elevation = camera.matrixWorld.elements[9]
    const cameraRadius = Math.hypot(camera.position.x, camera.position.z)
    const outside = THREE.MathUtils.smoothstep(cameraRadius, PLAY_RADIUS - 15, PLAY_RADIUS)
    bank.current.scale.z = 1 - outside * (1 - THREE.MathUtils.smoothstep(elevation, 0, 0.95))
    bank.current.material.map.offset.x = clock.elapsedTime * 0.002
  })
  return (
    <mesh ref={bank} geometry={ring} rotation={[-Math.PI / 2, 0, 0]} raycast={() => null} renderOrder={18}>
      <meshBasicMaterial map={texture} transparent depthWrite={false} side={THREE.DoubleSide} forceSinglePass/>
    </mesh>
  )
}
