import React from 'react'
import { usePortfolioStore } from '../../store/usePortfolioStore'

/**
 * CoordinatesDisplay
 * Standalone HUD component for inspecting live world coordinates of the player cat and mouse cursor.
 * Very useful for positioning new props, robots, fauna, landmarks, and obstacle radii.
 */
export const CoordinatesDisplay = ({ className = '' }) => {
  const catCurrentPos = usePortfolioStore((s) => s.catCurrentPos)
  const cursorWorldPos = usePortfolioStore((s) => s.cursorWorldPos)

  const catX = catCurrentPos ? catCurrentPos[0] : 0
  const catZ = catCurrentPos ? catCurrentPos[2] : 0

  return (
    <div
      className={`flex flex-col items-center gap-0.5 bg-[#faf6ee]/92 border border-[#231f1b]/15 rounded-lg px-2.5 py-1.5 shadow-md backdrop-blur-md select-all font-['JetBrains_Mono'] text-xs text-[#231f1b] ${className}`}
      title="Live World Coordinates (Cat & Aim)"
    >
      <div className="flex items-center gap-1.5 font-semibold">
        <span className="text-[#b85d28] text-[10px]">CAT</span>
        <span>X: {catX.toFixed(1)}</span>
        <span className="text-[#231f1b]/25">|</span>
        <span>Z: {catZ.toFixed(1)}</span>
      </div>

      {cursorWorldPos && (
        <div className="flex items-center gap-1.5 text-[10px] text-[#5a5248]">
          <span>AIM</span>
          <span>X: {cursorWorldPos[0].toFixed(1)}</span>
          <span className="text-[#231f1b]/25">|</span>
          <span>Z: {cursorWorldPos[1].toFixed(1)}</span>
        </div>
      )}
    </div>
  )
}

export default CoordinatesDisplay
