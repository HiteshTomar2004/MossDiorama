import React, { useMemo, useState } from 'react'
import { Billboard, Html } from '@react-three/drei'
import * as THREE from 'three'
import { usePortfolioStore } from '../../store/usePortfolioStore'
import { sfx } from '../../utils/sfxPlayer'
import { getCachedTexture } from '../../utils/textureCache'

export const NoticeBoard2D = ({ position = [4.4, 0, 6.6] }) => {
  const [hovered, setHovered] = useState(false)
  const is3DMode = usePortfolioStore((s) => s.is3DMode)
  const toggle3DMode = usePortfolioStore((s) => s.toggle3DMode)
  const texture = useMemo(() => getCachedTexture('/assets/props/sign_2d.webp'), [])

  const handleClick = (e) => {
    e.stopPropagation()
    sfx.playWood()
    document.body.style.cursor = 'auto'
    if (is3DMode) {
      toggle3DMode()
    }
  }

  const width = 2.75
  const height = 2.75

  return (
    <group
      position={position}
      onClick={handleClick}
      onPointerOver={(e) => {
        e.stopPropagation()
        setHovered(true)
        document.body.style.cursor = 'pointer'
      }}
      onPointerOut={() => {
        setHovered(false)
        document.body.style.cursor = 'auto'
      }}
    >
      {/* Ground contact shadow */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]} scale={[1.45, 0.85, 1]}>
        <circleGeometry args={[0.92, 20]} />
        <meshBasicMaterial color="#0a180d" transparent opacity={0.34} depthWrite={false} />
      </mesh>

      {/* Hand-painted gouache signboard sprite with proper depth testing */}
      <Billboard follow lockX={false} lockY={false} lockZ={false} position={[0, height * 0.48, 0]}>
        <mesh scale={hovered ? [width * 1.07, height * 1.07, 1] : [width, height, 1]}>
          <planeGeometry args={[1, 1]} />
          <meshBasicMaterial
            map={texture}
            transparent
            alphaTest={0.25}
            depthWrite={true}
            side={THREE.DoubleSide}
          />
        </mesh>
      </Billboard>

      {/* Clean hover prompt */}
      {hovered && (
        <Html position={[0, height + 0.35, 0]} center distanceFactor={22}>
          <div className="px-2.5 py-1 rounded-lg bg-[#faf6ee]/95 border border-[#231f1b]/20 shadow-md font-['Plus_Jakarta_Sans'] text-[11px] font-bold text-[#231f1b] whitespace-nowrap pointer-events-none">
            Open 2D View →
          </div>
        </Html>
      )}
    </group>
  )
}
