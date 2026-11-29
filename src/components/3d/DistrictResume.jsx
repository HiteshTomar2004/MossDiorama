import React, { useState } from 'react'
import { usePortfolioStore } from '../../store/usePortfolioStore'
import { WishingWell } from './WishingWell'
import { LandmarkLabel } from './LandmarkLabel'

export const DistrictResume = ({ position = [-85, 0, 78] }) => {
  const [hovered, setHovered] = useState(false)
  const openOverlay = usePortfolioStore((s) => s.openOverlay)
  const setActiveDistrict = usePortfolioStore((s) => s.setActiveDistrict)

  const handleClick = (e) => {
    e.stopPropagation()
    setActiveDistrict('resume')
    openOverlay('resume')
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
      <WishingWell position={[0, 0, 0]} onInspect={handleClick} hovered={hovered} />
      <LandmarkLabel
        index="03"
        title="Resume"
        subtitle="Wishing Well"
        position={[0, 7.2, 0]}
        hovered={hovered}
        accentColor="#8c6239"
        onClick={handleClick}
      />
    </group>
  )
}
