import React, { useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { Billboard, Sparkles } from '@react-three/drei'
import * as THREE from 'three'
import { getCachedTexture } from '../../utils/textureCache'
import { catLivePos } from '../../store/usePortfolioStore'
import { sfx } from '../../utils/sfxPlayer'

function createSusanooLabelTexture() {
  const canvas = document.createElement('canvas')
  canvas.width = 512
  canvas.height = 128
  const ctx = canvas.getContext('2d')
  ctx.clearRect(0, 0, 512, 128)

  // Warm parchment pill card matching diorama HUD
  const x = 16
  const y = 18
  const w = 480
  const h = 92
  const r = 20

  ctx.fillStyle = 'rgba(250, 246, 238, 0.96)'
  ctx.beginPath()
  ctx.moveTo(x + r, y)
  ctx.lineTo(x + w - r, y)
  ctx.quadraticCurveTo(x + w, y, x + w, y + r)
  ctx.lineTo(x + w, y + h - r)
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h)
  ctx.lineTo(x + r, y + h)
  ctx.quadraticCurveTo(x, y + h, x, y + h - r)
  ctx.lineTo(x, y + r)
  ctx.quadraticCurveTo(x, y, x + r, y)
  ctx.closePath()
  ctx.fill()

  ctx.strokeStyle = 'rgba(35, 31, 27, 0.22)'
  ctx.lineWidth = 4
  ctx.stroke()

  ctx.fillStyle = '#231f1b'
  ctx.font = '700 36px "Plus Jakarta Sans", system-ui, sans-serif'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText('Susanoo ? cuz why not', 256, 65)

  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.anisotropy = 4
  return tex
}

/**
 * SusanooGuardian
 * Purple Perfect Susanoo perched cleanly on the Spotify Lake shore (~10.1 units tall)
 * with grounded shadow and a 3D depth-tested floor nameplate by his feet.
 */
export const SusanooGuardian = ({ position = [106.5, 0, -86.0] }) => {
  const spriteTex = useMemo(() => getCachedTexture('/assets/props/susanoo_guardian.webp'), [])
  const labelTex = useMemo(() => createSusanooLabelTexture(), [])
  const shadowTex = useMemo(() => {
    const canvas = document.createElement('canvas')
    canvas.width = 64
    canvas.height = 64
    const ctx = canvas.getContext('2d')
    const grad = ctx.createRadialGradient(32, 32, 4, 32, 32, 30)
    grad.addColorStop(0.0, 'rgba(98, 32, 162, 0.50)')
    grad.addColorStop(0.60, 'rgba(134, 46, 208, 0.24)')
    grad.addColorStop(1.0, 'rgba(134, 46, 208, 0.0)')
    ctx.fillStyle = grad
    ctx.fillRect(0, 0, 64, 64)
    const tex = new THREE.CanvasTexture(canvas)
    tex.colorSpace = THREE.SRGBColorSpace
    return tex
  }, [])

  const bodyRef = useRef()
  const labelGroupRef = useRef()
  const { camera } = useThree()
  const height = 10.1
  const width = 7.06

  useFrame(({ clock }) => {
    const dx = catLivePos[0] - position[0]
    const dz = catLivePos[2] - position[2]
    if (Math.abs(dx) > 56 || Math.abs(dz) > 56) return

    const t = clock.getElapsedTime()
    if (bodyRef.current) {
      const breath = 1.0 + Math.sin(t * 2.0) * 0.008
      bodyRef.current.scale.set(breath, 1.0 + Math.cos(t * 2.0) * 0.008, 1)
    }

    // Keep floor nameplate neatly in front of Susanoo facing camera azimuth, always behind/under cat
    if (labelGroupRef.current) {
      const yaw = Math.atan2(camera.position.x - position[0], camera.position.z - position[2])
      labelGroupRef.current.rotation.y = yaw
    }
  })

  const handleClick = (e) => {
    e.stopPropagation()
    sfx.playRockBump()
  }

  return (
    <group position={position} name="susanoo-guardian">
      {/* Ground Contact Shadow under boots */}
      <mesh
        position={[0, 0.02, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
        scale={[5.8, 3.8, 1]}
        raycast={() => null}
        renderOrder={4}
      >
        <planeGeometry args={[1, 1]} />
        <meshBasicMaterial map={shadowTex} transparent depthWrite={false} />
      </mesh>

      {/* Depth-tested 3D ground plaque right in front of his feet (cat always renders on top) */}
      <group ref={labelGroupRef} rotation={[0, Math.PI / 4, 0]}>
        <mesh
          position={[0, 0.035, 2.35]}
          rotation={[-Math.PI / 2, 0, 0]}
          onClick={handleClick}
          renderOrder={5}
        >
          <planeGeometry args={[4.4, 1.1]} />
          <meshBasicMaterial
            map={labelTex}
            transparent
            alphaTest={0.05}
            depthWrite={false}
            polygonOffset
            polygonOffsetFactor={-2}
          />
        </mesh>
      </group>

      {/* Purple Susanoo Billboard */}
      <Billboard follow lockX={false} lockY={false} lockZ={false}>
        <mesh
          ref={bodyRef}
          position={[0, height * 0.47, 0]}
          onClick={handleClick}
          onPointerOver={(e) => {
            e.stopPropagation()
            document.body.style.cursor = 'pointer'
          }}
          onPointerOut={() => {
            document.body.style.cursor = 'auto'
          }}
          renderOrder={11}
        >
          <planeGeometry args={[width, height]} />
          <meshBasicMaterial
            map={spriteTex}
            transparent
            alphaTest={0.12}
            depthWrite={true}
            side={THREE.DoubleSide}
          />
        </mesh>
      </Billboard>

      {/* Subtle violet chakra motes around armor & twin blades */}
      <Sparkles
        count={8}
        scale={[6.2, 7.6, 3.2]}
        position={[0, 5.0, 0.3]}
        size={2.6}
        speed={0.45}
        noise={0.8}
        color="#c084fc"
        opacity={0.72}
      />
    </group>
  )
}
