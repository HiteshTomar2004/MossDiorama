import { useEffect, useRef, useState } from 'react'
import { ArrowLeft, Keyboard, Menu, Music2, Volume2, VolumeX, X } from 'lucide-react'
import { DISTRICT_COORDINATES, usePortfolioStore } from '../../store/usePortfolioStore'
import { MinimapCompass } from './MinimapCompass'
import './world.css'

function Controls({ hidden }) {
  const [expanded, setExpanded] = useState(false)
  const [hint, setHint] = useState(true)
  const player = usePortfolioStore(s => s.isSpotifyVisible)
  useEffect(() => {
    const timeout = setTimeout(() => setHint(false), 9000)
    return () => clearTimeout(timeout)
  }, [])

  useEffect(() => {
    if (!expanded) return
    function dismiss(event) {
      if (event.key === 'Escape' || (event.type === 'pointerdown' && !event.target.closest('.world-help'))) setExpanded(false)
    }
    window.addEventListener('keydown', dismiss)
    window.addEventListener('pointerdown', dismiss)
    return () => {
      window.removeEventListener('keydown', dismiss)
      window.removeEventListener('pointerdown', dismiss)
    }
  }, [expanded])

  if (hidden || player) return null
  return (
    <div className="world-help">
      {expanded && (
        <div className="world-paper help-sheet" id="world-help">
          <h2>Exploring the woods<span>.</span></h2>
          <dl>
            <div><dt>Walk</dt><dd>Drag, WASD or arrows</dd></div>
            <div><dt>Orbit</dt><dd>Right-drag or use two fingers</dd></div>
            <div><dt>Zoom</dt><dd>Scroll or pinch</dd></div>
          </dl>
          <p>Choose a pin on the map to walk to a landmark. Its page opens when you arrive.</p>
        </div>
      )}
      <div className="control-strip">
        <button aria-label="Controls" aria-expanded={expanded} onClick={() => { setHint(false); setExpanded(!expanded) }}>
          {expanded ? <X/> : <Keyboard/>} Controls
        </button>
        {hint && (
          <span>Drag to walk<button aria-label="Dismiss controls hint" onClick={() => setHint(false)}><X/></button></span>
        )}
      </div>
    </div>
  )
}

export function NavigationHeader() {
  const [menu, setMenu] = useState(false)
  const trigger = useRef(null)
  const links = useRef(null)
  const active = usePortfolioStore(s => s.activeDistrict)
  const returnToPage = usePortfolioStore(s => s.toggle3DMode)
  const playing = usePortfolioStore(s => s.audioPlaying)
  const audio = usePortfolioStore(s => s.toggleAudio)
  const music = usePortfolioStore(s => s.isSpotifyVisible)
  const player = usePortfolioStore(s => s.toggleSpotifyVisible)
  const panel = usePortfolioStore(s => s.activeOverlay)

  useEffect(() => {
    if (!menu) return
    links.current.querySelector('nav button').focus()
    function dismiss(event) {
      if (event.key === 'Escape') {
        setMenu(false)
        trigger.current.focus()
      } else if (event.type === 'pointerdown' && !event.target.closest('.world-navigation')) setMenu(false)
    }
    window.addEventListener('pointerdown', dismiss)
    window.addEventListener('keydown', dismiss)
    return () => {
      window.removeEventListener('pointerdown', dismiss)
      window.removeEventListener('keydown', dismiss)
    }
  }, [menu])

  function visit(id) {
    if (menu) trigger.current.focus()
    setMenu(false)
    const store = usePortfolioStore.getState()
    if (id === 'hearth') store.setActiveDistrict(id)
    else store.openOverlay(id)
  }

  return (
    <div className="world-hud" data-player={music}>
      <header className="world-header">
        <button className="world-tab" title="2D Reading View" onClick={returnToPage}>
          <ArrowLeft/> 2D<span>portfolio</span>
        </button>
        <div className="world-tools">
          <button className="world-tab" aria-pressed={playing} title={playing ? 'Mute ambient sound' : 'Play ambient sound'} onClick={audio}>
            {playing ? <Volume2/> : <VolumeX/>}
          </button>
          <button className="world-tab" aria-pressed={music} title="Music player" onClick={player}>
            <Music2/>
          </button>
        </div>
        <div className="world-navigation" onBlur={event => {
          if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) setMenu(false)
        }}>
          <button ref={trigger} className="world-tab" aria-label={menu ? 'Close navigation' : 'Open navigation'}
            aria-expanded={menu} aria-controls="world-links" onClick={() => setMenu(!menu)}>
            {menu ? <X/> : <Menu/>} Menu
          </button>
          <div ref={links} className="world-paper world-index" id="world-links" hidden={!menu}>
            <div className="world-brand">hiteshtomar<span>.</span>xyz</div>
            <nav aria-label="World navigation">
              {Object.entries(DISTRICT_COORDINATES).map(([id, place]) => (
                <button key={id} onClick={() => visit(id)} aria-label={place.name}
                  aria-current={id === (panel || active) ? 'location' : undefined}>
                  {place.name}<small>{place.landmark}</small>
                </button>
              ))}
            </nav>
          </div>
        </div>
      </header>
      <Controls hidden={menu || !!panel}/>
      {!menu && !panel && <MinimapCompass/>}
    </div>
  )
}
