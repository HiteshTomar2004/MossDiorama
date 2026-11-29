import React, { useState } from 'react'
import { usePortfolioStore } from '../../store/usePortfolioStore'
import { TravelerCabin } from './TravelerCabin'
import { LandmarkLabel } from './LandmarkLabel'

export const DistrictContact = ({ position = [88, 0, 85] }) => {
  const [hovered, setHovered] = useState(false)
  const openOverlay = usePortfolioStore((s) => s.openOverlay)
  const setActiveDistrict = usePortfolioStore((s) => s.setActiveDistrict)

  const handleClick = (e) => {
    e.stopPropagation()
    setActiveDistrict('contact')
    openOverlay('contact')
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
      <TravelerCabin position={[0, 0, 0]} onInspect={handleClick} hovered={hovered} />
      <LandmarkLabel
        index="04"
        title="Contact"
        subtitle="Cabin"
        position={[0, 11.6, 0]}
        hovered={hovered}
        accentColor="#b85d28"
        onClick={handleClick}
      />
    </group>
  )
}
