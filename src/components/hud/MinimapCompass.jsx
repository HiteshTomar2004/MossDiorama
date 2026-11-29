import React, { useMemo } from 'react'
import { usePortfolioStore, DISTRICT_COORDINATES } from '../../store/usePortfolioStore'

// Screen/Camera-Aligned Radar Projection (Rotated 45° Clockwise)
const RADAR_RAD = (45 * Math.PI) / 180
const COS_R = Math.cos(RADAR_RAD)
const SIN_R = Math.sin(RADAR_RAD)

function worldToRadar(x, z) {
  const rx = x * COS_R - z * SIN_R
  const ry = x * SIN_R + z * COS_R

  const scale = 30 / 125
  let dx = rx * scale
  let dy = ry * scale

  const dist = Math.hypot(dx, dy)
  const maxR = 35
  if (dist > maxR) {
    dx = (dx / dist) * maxR
    dy = (dy / dist) * maxR
  }

  return {
    left: `${50 + dx}%`,
    top: `${50 + dy}%`,
  }
}

export const MinimapCompass = () => {
  const activeDistrict = usePortfolioStore((s) => s.activeDistrict)
  const setActiveDistrict = usePortfolioStore((s) => s.setActiveDistrict)
  const openOverlay = usePortfolioStore((s) => s.openOverlay)
  const catCurrentPos = usePortfolioStore((s) => s.catCurrentPos)
  const setCatTarget = usePortfolioStore((s) => s.setCatTarget)
  const catReady = usePortfolioStore((s) => s.catReady)

  const catX = catCurrentPos ? catCurrentPos[0] : 0
  const catZ = catCurrentPos ? catCurrentPos[2] : 0

  const districtPositions = useMemo(() => {
    const map = {}
    for (const [key, item] of Object.entries(DISTRICT_COORDINATES)) {
      map[key] = worldToRadar(item.x, item.z)
    }
    return map
  }, [])

  const catRadarPos = useMemo(() => worldToRadar(catX, catZ), [catX, catZ])

  if (!catReady) return null

  const handleRadarClick = (e) => {
    const rect = e.currentTarget.getBoundingClientRect()
    const clickX = (e.clientX - rect.left) / rect.width - 0.5
    const clickY = (e.clientY - rect.top) / rect.height - 0.5

    const scaleInv = 125 / 0.3
    const rx = clickX * scaleInv
    const ry = clickY * scaleInv

    const targetX = rx * COS_R + ry * SIN_R
    const targetZ = -rx * SIN_R + ry * COS_R
    setCatTarget([targetX, 0, targetZ])
  }

  const handleSpotClick = (e, key, item) => {
    e.stopPropagation()
    setActiveDistrict(key)
    const targetX = item.stopX ?? item.x
    const targetZ = item.stopZ ?? item.z
    setCatTarget([targetX, 0, targetZ])
    const distToDistrict = Math.hypot(catX - item.x, catZ - item.z)
    if (distToDistrict < 22 && key !== 'hearth') {
      openOverlay(key)
    }
  }

  const activeZone = DISTRICT_COORDINATES[activeDistrict] || DISTRICT_COORDINATES.hearth

  return (
    <div className="fixed bottom-5 right-5 z-40 hidden sm:flex flex-col items-center pointer-events-none select-none">
      <div
        onClick={handleRadarClick}
        title="Click map to walk there · Click a pin to visit landmark"
        className="relative w-28 h-28 rounded-full bg-[#faf6ee]/95 border border-[#231f1b]/15 shadow-[0_8px_28px_rgba(35,31,27,0.12)] flex items-center justify-center pointer-events-auto cursor-crosshair overflow-hidden"
      >
        {/* Cardinal ticks aligned with rotated isometric axes */}
        <span
          style={{ left: '80%', top: '20%' }}
          className="absolute -translate-x-1/2 -translate-y-1/2 font-['JetBrains_Mono'] text-[9px] font-bold text-[#b85d28] pointer-events-none"
        >
          N
        </span>
        <span
          style={{ left: '80%', top: '80%' }}
          className="absolute -translate-x-1/2 -translate-y-1/2 font-['JetBrains_Mono'] text-[8px] font-medium text-[#7d7367] pointer-events-none"
        >
          E
        </span>
        <span
          style={{ left: '20%', top: '80%' }}
          className="absolute -translate-x-1/2 -translate-y-1/2 font-['JetBrains_Mono'] text-[8px] font-medium text-[#7d7367] pointer-events-none"
        >
          S
        </span>
        <span
          style={{ left: '20%', top: '20%' }}
          className="absolute -translate-x-1/2 -translate-y-1/2 font-['JetBrains_Mono'] text-[8px] font-medium text-[#7d7367] pointer-events-none"
        >
          W
        </span>

        {/* Hairline cartographic rings & crosshairs */}
        <div className="absolute inset-3 rounded-full border border-[#231f1b]/[0.07] pointer-events-none" />
        <div className="absolute inset-7 rounded-full border border-[#231f1b]/[0.1] pointer-events-none" />
        <div className="absolute inset-x-3 top-1/2 h-[1px] bg-[#231f1b]/[0.06] pointer-events-none rotate-45" />
        <div className="absolute inset-y-3 left-1/2 w-[1px] bg-[#231f1b]/[0.06] pointer-events-none rotate-45" />

        {/* District pins */}
        {Object.entries(DISTRICT_COORDINATES).map(([key, item]) => {
          const pos = districtPositions[key] || { left: '50%', top: '50%' }
          const distToDistrict = Math.hypot(catX - item.x, catZ - item.z)
          const isNearby = distToDistrict < 25
          const isActive = activeDistrict === key
          const isHearth = key === 'hearth'

          return (
            <button
              key={key}
              type="button"
              onClick={(e) => handleSpotClick(e, key, item)}
              title={`${item.name} — ${item.landmark}`}
              aria-label={`Travel to ${item.name}`}
              style={{
                left: pos.left,
                top: pos.top,
                backgroundColor: isHearth ? '#c25928' : isNearby || isActive ? item.accent : '#5a5248',
              }}
              className={`absolute -translate-x-1/2 -translate-y-1/2 rounded-full transition-transform duration-150 cursor-pointer flex items-center justify-center border border-[#faf6ee] ${
                isNearby || isActive
                  ? 'w-3.5 h-3.5 scale-110 shadow-[0_0_0_2px_rgba(35,31,27,0.2)] z-20'
                  : 'w-2.5 h-2.5 hover:scale-125 opacity-85 hover:opacity-100 z-10'
              }`}
            >
              {isHearth && <span className="w-1 h-1 rounded-full bg-[#faf6ee]" />}
            </button>
          )
        })}

        {/* Live Cat Marker */}
        <div
          style={{ left: catRadarPos.left, top: catRadarPos.top }}
          className="absolute -translate-x-1/2 -translate-y-1/2 pointer-events-none z-30 flex items-center justify-center transition-all duration-75"
        >
          <div className="w-4 h-4 rounded-full bg-[#231f1b]/15 flex items-center justify-center">
            <div className="w-2.5 h-2.5 rounded-full bg-[#231f1b] border-[1.5px] border-[#faf6ee] shadow-sm" />
          </div>
        </div>
      </div>

      {/* Concise Field Zone Label */}
      <div className="mt-1.5 px-2.5 py-0.5 rounded-md bg-[#faf6ee]/85 border border-[#231f1b]/10 shadow-xs">
        <span className="font-['JetBrains_Mono'] text-[10px] tracking-wider text-[#5a5248] uppercase font-medium">
          {activeZone.landmark}
        </span>
      </div>
    </div>
  )
}
