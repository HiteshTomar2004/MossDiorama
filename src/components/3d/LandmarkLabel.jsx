import React from 'react'
import { Html } from '@react-three/drei'
import { ArrowUpRight } from 'lucide-react'

/**
 * Clean field-guide style world label pinned above 3D landmarks.
 */
export const LandmarkLabel = ({
  index,
  title,
  subtitle,
  position = [0, 9, 0],
  hovered = false,
  accentColor = '#b85d28',
  onClick,
}) => {
  return (
    <Html position={position} center distanceFactor={28}>
      <button
        type="button"
        onClick={onClick}
        className={`group flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#faf6ee]/95 border transition-all duration-200 select-none cursor-pointer shadow-[0_4px_16px_rgba(35,31,27,0.12)] ${
          hovered
            ? 'border-[#231f1b]/35 -translate-y-1 shadow-[0_8px_22px_rgba(35,31,27,0.18)]'
            : 'border-[#231f1b]/15 opacity-95 hover:opacity-100'
        }`}
      >
        <span
          className="w-1.5 h-1.5 rounded-full shrink-0"
          style={{ backgroundColor: accentColor }}
          aria-hidden="true"
        />
        <span className="font-['JetBrains_Mono'] text-[10px] font-medium text-[#6e655b] tracking-tight">
          {index}
        </span>
        <span className="font-['Plus_Jakarta_Sans'] text-xs font-semibold text-[#231f1b] tracking-tight whitespace-nowrap">
          {title}
        </span>
        {subtitle && (
          <span className="hidden sm:inline font-['Newsreader'] italic text-[11px] text-[#6e655b] whitespace-nowrap">
            · {subtitle}
          </span>
        )}
        <ArrowUpRight
          className={`w-3 h-3 text-[#6e655b] transition-transform duration-200 shrink-0 ${
            hovered ? 'translate-x-0.5 -translate-y-0.5 text-[#231f1b]' : ''
          }`}
        />
      </button>
    </Html>
  )
}
