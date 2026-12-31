import React, { useLayoutEffect, useRef } from 'react'
import { usePortfolioStore } from './store/usePortfolioStore'
import { WorldEntry } from './components/overlays/WorldEntry'
import { AudioController } from './components/hud/AudioController'
import { SpotifyPlayer } from './components/hud/SpotifyPlayer'
import { FullReadingView, WorldPanel } from './components/overlays/FullReadingView'

export function App() {
  const is3DMode = usePortfolioStore((s) => s.is3DMode)
  const visible = usePortfolioStore(s => s.worldVisible)
  const activeOverlay = usePortfolioStore((s) => s.activeOverlay)
  const returnPosition = useRef(0)
  useLayoutEffect(() => {
    function syncView() {
      usePortfolioStore.setState({
        is3DMode: location.hash === '#world', activeOverlay: null, worldVisible: false, entryOrigin: null,
        catTarget: null, catIsMoving: false,
      })
    }
    window.addEventListener('hashchange', syncView)
    const savePosition = usePortfolioStore.subscribe((state, prev) => {
      if (state.is3DMode && !prev.is3DMode) returnPosition.current = window.scrollY
    })
    return () => {
      window.removeEventListener('hashchange', syncView)
      savePosition()
    }
  }, [])

  useLayoutEffect(() => {
    if (!is3DMode) {
      const anchor = document.getElementById(location.hash.slice(1))
      if (returnPosition.current) window.scrollTo({ top: returnPosition.current, behavior: 'instant' })
      else anchor?.scrollIntoView({ behavior: 'instant' })
    }
  }, [is3DMode])

  return (
    <div className="relative min-h-screen bg-[#0a0e0c] text-[#f0ede6] font-['Newsreader'] selection:bg-[#c89658]/30 selection:text-[#ffd699]">
      <div hidden={is3DMode && visible} inert={is3DMode} className={is3DMode ? 'departing' : ''}>
        <FullReadingView />
      </div>

      {/* Procedural Ambient Audio Synthesizer */}
      <AudioController />

      {is3DMode && <WorldEntry/>}
      {is3DMode && visible && activeOverlay && <WorldPanel key={activeOverlay} section={activeOverlay}/>}

      {/* Floating Spotify Music Player Widget */}
      <SpotifyPlayer />
    </div>
  )
}

export default App
