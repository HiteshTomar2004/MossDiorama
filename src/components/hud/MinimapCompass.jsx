import { useState } from 'react'
import { Flame, Folder, BookOpen, FileText, Mail } from 'lucide-react'
import { usePortfolioStore, DISTRICT_COORDINATES } from '../../store/usePortfolioStore'

const pins = { hearth: Flame, projects: Folder, blog: BookOpen, resume: FileText, contact: Mail }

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

const landmarks = Object.entries(DISTRICT_COORDINATES).map(([key, item]) => ({
  key, item, Icon: pins[key], position: worldToRadar(item.x, item.z),
}))

export const MinimapCompass = () => {
  const [preview, setPreview] = useState(null)
  const setActiveDistrict = usePortfolioStore((s) => s.setActiveDistrict)
  const openOverlay = usePortfolioStore((s) => s.openOverlay)
  const catCurrentPos = usePortfolioStore((s) => s.catCurrentPos)
  const setCatTarget = usePortfolioStore((s) => s.setCatTarget)

  const catX = catCurrentPos ? catCurrentPos[0] : 0
  const catZ = catCurrentPos ? catCurrentPos[2] : 0

  const catRadarPos = worldToRadar(catX, catZ)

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
    const distToDistrict = Math.hypot(catX - item.x, catZ - item.z)
    if (distToDistrict < 22 && key !== 'hearth') {
      openOverlay(key)
    }
  }

  const nearest = landmarks.find(({ item }) => Math.hypot(catX - item.x, catZ - item.z) < 22)
  return (
    <aside className="world-map" aria-label="Landmarks">
      <div className="map-dial world-paper" onClick={handleRadarClick} title="Click to walk or select a landmark">
        <svg viewBox="0 0 100 100" aria-hidden="true">
          <circle cx="50" cy="50" r="46"/>
          <circle cx="50" cy="50" r="30" strokeDasharray="1 3"/>
          <path d="M18 18L82 82 M18 82L82 18"/>
        </svg>
        <span className="north">N</span>
        {landmarks.map(({ key, item, Icon, position }) => (
          <button key={key} type="button" onClick={e => handleSpotClick(e, key, item)}
            title={item.name + ' · ' + item.landmark} aria-label={'Travel to ' + item.name}
            onPointerEnter={() => setPreview(item)} onPointerLeave={() => setPreview(null)}
            onFocus={() => setPreview(item)} onBlur={() => setPreview(null)}
            style={position} aria-current={nearest?.key === key ? 'location' : undefined}>
            <Icon aria-hidden="true"/>
          </button>
        ))}
        <div className="cat-pin" style={catRadarPos}/>
      </div>
      <span className="map-caption">{preview?.name || nearest?.item.landmark || 'Woodland'}</span>
    </aside>
  )
}
