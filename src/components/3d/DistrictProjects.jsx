import React, { useState } from 'react'
import { usePortfolioStore } from '../../store/usePortfolioStore'
import { RunicMonolith } from './RunicMonolith'
import { LandmarkLabel } from './LandmarkLabel'

export const DistrictProjects = ({ position = [-65, 0, -70] }) => {
  const [hovered, setHovered] = useState(false)
  const openOverlay = usePortfolioStore((s) => s.openOverlay)
  const setActiveDistrict = usePortfolioStore((s) => s.setActiveDistrict)

  const handleClick = (e) => {
    e.stopPropagation()
    setActiveDistrict('projects')
    openOverlay('projects')
  }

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
      <RunicMonolith position={[0, 0, 0]} onInspect={handleClick} hovered={hovered} />
      <LandmarkLabel
        index="01"
        title="Projects"
        subtitle="Monolith"
        position={[0, 10.4, 0]}
        hovered={hovered}
        accentColor="#2d7a78"
        onClick={handleClick}
      />
    </group>
  )
}
