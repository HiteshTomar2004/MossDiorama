import React, { useState, useEffect, Suspense, lazy } from 'react'
import { usePortfolioStore } from './store/usePortfolioStore'
import { NavigationHeader } from './components/hud/NavigationHeader'
import { MinimapCompass } from './components/hud/MinimapCompass'
import { AudioController } from './components/hud/AudioController'
import { SpotifyPlayer } from './components/hud/SpotifyPlayer'
import { OverlayProjects } from './components/overlays/OverlayProjects'
import { OverlayResume } from './components/overlays/OverlayResume'
import { OverlayBlog } from './components/overlays/OverlayBlog'
import { OverlayContact } from './components/overlays/OverlayContact'
import { FullReadingView } from './components/overlays/FullReadingView'
import { AsciiDonut } from './components/common/AsciiDonut'
import { X } from 'lucide-react'

const WorldScene = lazy(() => import('./components/3d/WorldScene'))

export function App() {
  const is3DMode = usePortfolioStore((s) => s.is3DMode)
  const is2DDarkMode = usePortfolioStore((s) => s.is2DDarkMode)
  const activeOverlay = usePortfolioStore((s) => s.activeOverlay)
  const catReady = usePortfolioStore((s) => s.catReady)
  const [showHint, setShowHint] = useState(true)

  useEffect(() => {
    if (!catReady) return
    const timer = setTimeout(() => setShowHint(false), 9000)
    return () => clearTimeout(timer)
  }, [catReady])

  const isLight2D = !is3DMode && !is2DDarkMode

  return (
    <div
      className={`relative min-h-screen transition-colors duration-300 ${
        isLight2D
          ? 'bg-[#fcfbf9] text-neutral-900 font-["Newsreader"] selection:bg-neutral-900 selection:text-white'
          : is3DMode
          ? 'bg-[#0a0e0c] text-[#f0ede6] font-["Newsreader"] selection:bg-[#c89658]/30 selection:text-[#ffd699]'
          : 'bg-[#0e0f12] text-[#f4f4f6] font-["Newsreader"] selection:bg-neutral-700 selection:text-white'
      }`}
    >
      {/* HUD Navigation Header */}
      <NavigationHeader />

      {/* Procedural Ambient Audio Synthesizer */}
      <AudioController />

      {/* Main View: 3D Isometric Realm OR 2D Reading View with Ascii Donut Background */}
      {is3DMode ? (
        <>
          <Suspense fallback={<div className="fixed inset-0 bg-[#e6dfd1]" />}>
            <WorldScene />
          </Suspense>
          <MinimapCompass />

          {/* Minimal Controls Strip (only once Cat is ready) */}
          {catReady && showHint && (
            <div className="fixed bottom-5 left-1/2 -translate-x-1/2 z-30 animate-fadeIn">
              <div className="flex items-center gap-3 px-3.5 py-2 rounded-xl bg-[#faf6ee]/95 border border-[#231f1b]/12 shadow-[0_6px_24px_rgba(35,31,27,0.1)] text-[#4f473e] font-['Plus_Jakarta_Sans',sans-serif] text-xs whitespace-nowrap">
                <span className="flex items-center gap-1.5">
                  <kbd className="px-1.5 py-0.5 rounded bg-[#231f1b]/[0.07] font-['JetBrains_Mono'] text-[10px] text-[#231f1b] font-medium">
                    Drag
                  </kbd>
                  <span>steer</span>
                </span>
                <span className="text-[#231f1b]/20 hidden sm:inline">·</span>
                <span className="hidden sm:flex items-center gap-1.5">
                  <kbd className="px-1.5 py-0.5 rounded bg-[#231f1b]/[0.07] font-['JetBrains_Mono'] text-[10px] text-[#231f1b] font-medium">
                    WASD
                  </kbd>
                  <span>walk</span>
                </span>
                <span className="text-[#231f1b]/20 hidden md:inline">·</span>
                <span className="hidden md:flex items-center gap-1.5">
                  <kbd className="px-1.5 py-0.5 rounded bg-[#231f1b]/[0.07] font-['JetBrains_Mono'] text-[10px] text-[#231f1b] font-medium">
                    Right-drag
                  </kbd>
                  <span>orbit</span>
                </span>
                <span className="text-[#231f1b]/20 hidden md:inline">·</span>
                <span className="hidden md:flex items-center gap-1.5">
                  <kbd className="px-1.5 py-0.5 rounded bg-[#231f1b]/[0.07] font-['JetBrains_Mono'] text-[10px] text-[#231f1b] font-medium">
                    Scroll
                  </kbd>
                  <span>zoom</span>
                </span>
                <button
                  type="button"
                  onClick={() => setShowHint(false)}
                  aria-label="Dismiss controls hint"
                  className="ml-0.5 p-0.5 rounded hover:bg-[#231f1b]/10 text-[#6e655b] hover:text-[#231f1b] transition-colors cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}
        </>
      ) : (
        <>
          <AsciiDonut isLight={isLight2D} />
          <FullReadingView />
        </>
      )}

      {/* Floating Spotify Music Player Widget */}
      <SpotifyPlayer />

      {/* 2D Interactive Overlays */}
      {activeOverlay === 'projects' && <OverlayProjects />}
      {activeOverlay === 'resume' && <OverlayResume />}
      {activeOverlay === 'blog' && <OverlayBlog />}
      {activeOverlay === 'contact' && <OverlayContact />}
    </div>
  )
}

export default App
