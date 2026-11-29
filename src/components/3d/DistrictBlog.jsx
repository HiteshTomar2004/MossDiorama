import React, { useState } from 'react'
import { usePortfolioStore } from '../../store/usePortfolioStore'
import { BioluminescentMushroom } from './BioluminescentMushroom'
import { LandmarkLabel } from './LandmarkLabel'

export const DistrictBlog = ({ position = [-75, 0, 65] }) => {
  const [hovered, setHovered] = useState(false)
  const openOverlay = usePortfolioStore((s) => s.openOverlay)
  const setActiveDistrict = usePortfolioStore((s) => s.setActiveDistrict)

  const handleClick = (e) => {
    e.stopPropagation()
    setActiveDistrict('blog')
    openOverlay('blog')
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
      <BioluminescentMushroom position={[0, 0, 0]} onInspect={handleClick} hovered={hovered} />
      <LandmarkLabel
        index="02"
        title="Notes"
        subtitle="Mushroom Grove"
        position={[0, 8.6, 0]}
        hovered={hovered}
        accentColor="#3f6b52"
        onClick={handleClick}
      />
    </group>
  )
}
