import React, { useState, useEffect } from 'react'
import {
  Volume2,
  VolumeX,
  BookOpen,
  Box,
  Sun,
  Moon,
  Menu,
  X,
} from 'lucide-react'
import { usePortfolioStore, DISTRICT_COORDINATES } from '../../store/usePortfolioStore'

export const NavigationHeader = () => {
  const activeDistrict = usePortfolioStore((s) => s.activeDistrict)
  const setActiveDistrict = usePortfolioStore((s) => s.setActiveDistrict)
  const openOverlay = usePortfolioStore((s) => s.openOverlay)
  const is3DMode = usePortfolioStore((s) => s.is3DMode)
  const toggle3DMode = usePortfolioStore((s) => s.toggle3DMode)
  const is2DDarkMode = usePortfolioStore((s) => s.is2DDarkMode)
  const toggle2DDarkMode = usePortfolioStore((s) => s.toggle2DDarkMode)
  const audioPlaying = usePortfolioStore((s) => s.audioPlaying)
  const toggleAudio = usePortfolioStore((s) => s.toggleAudio)
  const isSpotifyVisible = usePortfolioStore((s) => s.isSpotifyVisible)
  const toggleSpotifyVisible = usePortfolioStore((s) => s.toggleSpotifyVisible)

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [show2DCallout, setShow2DCallout] = useState(true)
  const isLight2D = !is3DMode && !is2DDarkMode

  // Scroll spy in 2D reading mode
  useEffect(() => {
    if (is3DMode) return

    const sectionIds = ['hearth', 'projects', 'resume', 'blog', 'contact']
    const handleScroll = () => {
      const scrollY = window.scrollY + 200
      for (let i = sectionIds.length - 1; i >= 0; i--) {
        const el = document.getElementById(sectionIds[i])
        if (el && el.offsetTop <= scrollY) {
          usePortfolioStore.setState({ activeDistrict: sectionIds[i] })
          break
        }
      }
    }

    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [is3DMode])

  const handleNavClick = (districtId) => {
    setActiveDistrict(districtId)
    setMobileMenuOpen(false)

    if (is3DMode) {
      if (districtId !== 'hearth') {
        openOverlay(districtId)
      }
    } else {
      const el = document.getElementById(districtId)
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' })
      }
    }
  }

  const navLabels = {
    hearth: 'Home',
    projects: 'Projects',
    blog: 'Notes',
    resume: 'Resume',
    contact: 'Contact',
  }

  // Cohesive surfaces: 3D omits backdrop-blur over live WebGL canvas for zero compositor stall
  const surfaceClass = is3DMode
    ? 'bg-[#faf6ee]/95 border border-[#231f1b]/12 shadow-[0_4px_20px_rgba(35,31,27,0.08)] text-[#231f1b]'
    : isLight2D
    ? 'bg-white/95 backdrop-blur-md border border-neutral-200/90 shadow-sm text-neutral-900'
    : 'bg-[#121416]/95 backdrop-blur-md border border-white/[0.08] shadow-lg text-[#f4f4f6]'

  const utilityButtonBase = is3DMode
    ? 'bg-[#faf6ee]/90 hover:bg-[#f2ece0] text-[#4f473e] hover:text-[#231f1b] border-[#231f1b]/12 shadow-[0_2px_12px_rgba(35,31,27,0.06)]'
    : isLight2D
    ? 'bg-white/95 hover:bg-neutral-100 text-neutral-700 border-neutral-200/90 shadow-sm'
    : 'bg-[#141619]/90 hover:bg-[#1c1f24] text-neutral-300 hover:text-white border-white/[0.1] shadow-sm'

  return (
    <>
      <header className="fixed top-0 left-0 right-0 z-40 px-4 sm:px-8 py-4 sm:py-5 flex items-center justify-between pointer-events-none select-none font-['Plus_Jakarta_Sans',sans-serif]">
        {/* Left brand monogram in 3D / subtle spacer */}
        <div className="pointer-events-auto hidden lg:flex items-center">
          {is3DMode && (
            <button
              type="button"
              onClick={() => handleNavClick('hearth')}
              className="px-3 py-1.5 rounded-lg bg-[#faf6ee]/95 border border-[#231f1b]/10 text-[#231f1b] hover:border-[#231f1b]/25 transition-colors cursor-pointer flex items-center gap-2 shadow-[0_2px_10px_rgba(35,31,27,0.05)]"
            >
              <span className="font-['Instrument_Serif'] text-base leading-none">Hitesh Tomar</span>
              <span className="text-[#231f1b]/25">·</span>
              <span className="font-['JetBrains_Mono'] text-[10px] text-[#6e655b] uppercase tracking-wider">
                Portfolio
              </span>
            </button>
          )}
        </div>

        {/* Center Navigation Capsule */}
        <nav
          aria-label="Primary"
          className={`pointer-events-auto hidden md:flex items-center gap-1 p-1 rounded-xl border transition-all duration-200 md:absolute md:left-1/2 md:-translate-x-1/2 ${surfaceClass}`}
        >
          {Object.entries(DISTRICT_COORDINATES).map(([key, item]) => {
            const isActive = activeDistrict === key
            const label = navLabels[key] || item.name
            return (
              <button
                key={key}
                type="button"
                onClick={() => handleNavClick(key)}
                className={`px-3.5 py-1.5 rounded-lg text-[13px] font-medium transition-colors duration-150 cursor-pointer ${
                  isActive
                    ? is3DMode
                      ? 'bg-[#231f1b] text-[#faf6ee] font-semibold shadow-xs'
                      : isLight2D
                      ? 'bg-neutral-900 text-white font-semibold shadow-xs'
                      : 'bg-white/[0.15] text-white font-semibold'
                    : is3DMode
                    ? 'text-[#5e554b] hover:text-[#231f1b] hover:bg-[#231f1b]/[0.06]'
                    : isLight2D
                    ? 'text-neutral-600 hover:text-neutral-950 hover:bg-neutral-100'
                    : 'text-neutral-400 hover:text-white hover:bg-white/[0.06]'
                }`}
              >
                {label}
              </button>
            )
          })}
        </nav>

        {/* Right Utility Controls */}
        <div className="pointer-events-auto flex items-center gap-2 ml-auto">
          {/* 2D Light/Dark Switch */}
          {!is3DMode && (
            <button
              type="button"
              onClick={toggle2DDarkMode}
              className={`p-2 sm:px-3 sm:py-1.5 rounded-xl border transition-colors duration-150 cursor-pointer flex items-center gap-1.5 text-xs font-medium ${utilityButtonBase}`}
              title={is2DDarkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            >
              {is2DDarkMode ? (
                <Sun className="w-3.5 h-3.5 text-amber-400" />
              ) : (
                <Moon className="w-3.5 h-3.5 text-neutral-700" />
              )}
              <span className="hidden lg:inline">{is2DDarkMode ? 'Dark' : 'Light'}</span>
            </button>
          )}

          {/* Ambient Audio Toggle */}
          <button
            type="button"
            onClick={toggleAudio}
            className={`p-2 sm:px-3 sm:py-1.5 rounded-xl border transition-colors duration-150 cursor-pointer flex items-center gap-1.5 text-xs font-medium ${
              audioPlaying
                ? is3DMode
                  ? 'bg-[#b85d28]/14 text-[#8c3f14] border-[#b85d28]/35 font-semibold shadow-xs'
                  : isLight2D
                  ? 'bg-neutral-200 text-neutral-900 border-neutral-300 font-semibold'
                  : 'bg-[#1c1f24] text-amber-300 border-amber-400/35 font-semibold'
                : utilityButtonBase
            }`}
            title={audioPlaying ? 'Mute ambient sound' : 'Play ambient sound'}
          >
            {audioPlaying ? (
              <Volume2 className="w-3.5 h-3.5 shrink-0" />
            ) : (
              <VolumeX className="w-3.5 h-3.5 shrink-0" />
            )}
            <span className="hidden sm:inline">{audioPlaying ? 'Sound On' : 'Muted'}</span>
          </button>

          {/* Spotify Player Toggle */}
          <button
            type="button"
            onClick={toggleSpotifyVisible}
            className={`p-2 sm:px-3 sm:py-1.5 rounded-xl border transition-colors duration-150 cursor-pointer flex items-center gap-1.5 text-xs font-medium ${
              isSpotifyVisible
                ? is3DMode
                  ? 'bg-[#1db954]/14 text-[#167d3b] border-[#1db954]/40 font-semibold shadow-xs'
                  : isLight2D
                  ? 'bg-[#1db954]/15 text-[#15803d] border-[#1db954]/40 font-semibold'
                  : 'bg-[#1db954]/15 text-[#1db954] border-[#1db954]/40 font-semibold'
                : utilityButtonBase
            }`}
            title={isSpotifyVisible ? 'Hide Music Player' : 'Open Music Player'}
          >
            <svg className="w-3.5 h-3.5 fill-[#1db954] shrink-0" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M12 0C5.373 0 0 5.373 0 12s5.373 12 12 12 12-5.373 12-12S18.627 0 12 0zm5.521 17.34c-.24.359-.66.48-1.021.24-2.82-1.74-6.36-2.101-10.561-1.141-.418.122-.779-.179-.899-.539-.12-.421.18-.78.54-.9 4.56-1.021 8.52-.6 11.64 1.32.42.18.48.66.301 1.02zm1.44-3.3c-.301.42-.841.6-1.262.3-3.239-1.98-8.159-2.58-11.939-1.38-.479.12-1.02-.12-1.14-.6-.12-.48.12-1.021.6-1.141C9.6 9.9 15 10.561 18.72 12.84c.361.181.54.78.241 1.2zm.12-3.36C15.24 8.4 8.82 8.16 5.16 9.301c-.6.179-1.2-.181-1.38-.721-.18-.601.18-1.2.72-1.381 4.26-1.26 11.28-1.02 15.721 1.621.539.3.719 1.02.419 1.56-.299.421-1.02.599-1.559.3z" />
            </svg>
            <span className="hidden sm:inline">Music</span>
          </button>

          {/* Segmented 3D / 2D Mode Toggle + Hand-drawn Quick-Scan Arrow Callout */}
          <div className="relative flex items-center">
            <div
              role="group"
              aria-label="View Mode"
              className={`flex items-center p-0.5 rounded-xl border ${
                is3DMode
                  ? 'bg-[#faf6ee]/90 border-[#231f1b]/15 shadow-[0_2px_12px_rgba(35,31,27,0.06)]'
                  : isLight2D
                  ? 'bg-neutral-100 border-neutral-200/90'
                  : 'bg-[#141619]/90 border-white/[0.1]'
              }`}
            >
              <button
                type="button"
                onClick={() => !is3DMode && toggle3DMode()}
                className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors cursor-pointer flex items-center gap-1 ${
                  is3DMode
                    ? 'bg-[#231f1b] text-[#faf6ee]'
                    : isLight2D
                    ? 'text-neutral-600 hover:text-neutral-900'
                    : 'text-neutral-400 hover:text-white'
                }`}
                title="3D Diorama World"
              >
                <Box className="w-3 h-3" />
                <span>3D</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  if (is3DMode) {
                    setShow2DCallout(false)
                    toggle3DMode()
                  }
                }}
                className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors cursor-pointer flex items-center gap-1 ${
                  !is3DMode
                    ? isLight2D
                      ? 'bg-neutral-900 text-white'
                      : 'bg-white text-neutral-950'
                    : 'text-[#6e655b] hover:text-[#231f1b]'
                }`}
                title="2D Reading View"
              >
                <BookOpen className="w-3 h-3" />
                <span>2D</span>
              </button>
            </div>

            {/* Hand-drawn double-loop curly arrow pointing directly to the 2D button */}
            {is3DMode && show2DCallout && (
              <div className="hidden sm:flex items-end gap-1 absolute top-full right-5 mt-1 pointer-events-auto">
                <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#faf6ee]/95 backdrop-blur-sm border border-[#231f1b]/20 shadow-[0_4px_14px_rgba(35,31,27,0.1)] mb-1">
                  <button
                    type="button"
                    onClick={() => {
                      setShow2DCallout(false)
                      toggle3DMode()
                    }}
                    className="font-['Plus_Jakarta_Sans',sans-serif] text-xs font-bold tracking-tight text-[#231f1b] hover:text-[#b85d28] transition-colors cursor-pointer whitespace-nowrap"
                  >
                    Quick view? Switch to 2D
                  </button>
                  <button
                    type="button"
                    onClick={() => setShow2DCallout(false)}
                    aria-label="Dismiss 2D quick view arrow"
                    className="p-0.5 rounded hover:bg-[#231f1b]/10 text-[#6e655b] hover:text-[#231f1b] transition-colors cursor-pointer"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>

                {/* Curly loop ink arrow SVG sweeping bottom-left up toward center of 2D button */}
                <button
                  type="button"
                  onClick={() => {
                    setShow2DCallout(false)
                    toggle3DMode()
                  }}
                  aria-label="Switch to 2D view"
                  className="cursor-pointer group shrink-0"
                >
                  <svg
                    width="54"
                    height="54"
                    viewBox="0 0 110 110"
                    fill="none"
                    className="text-[#231f1b] drop-shadow-[0_1px_1px_rgba(250,246,238,0.9)] group-hover:text-[#b85d28] transition-colors"
                  >
                    {/* Double-loop curly path aimed cleanly up-right to center of 2D toggle */}
                    <path
                      d="M 8 88 C 12 104, 34 103, 35 84 C 36 69, 17 69, 19 83 C 21 97, 55 96, 61 66 C 65 45, 36 44, 36 60 C 36 74, 68 70, 92 22"
                      stroke="currentColor"
                      strokeWidth="5.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    {/* Hollow chunky hand-drawn arrowhead pointing cleanly at 2D */}
                    <path
                      d="M 82 20 L 98 7 L 99 28 Z"
                      fill="#faf6ee"
                      stroke="currentColor"
                      strokeWidth="5.4"
                      strokeLinejoin="round"
                    />
                  </svg>
                </button>
              </div>
            )}
          </div>

          {/* Mobile Hamburger Menu Toggle */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className={`md:hidden p-2 rounded-xl border transition-colors cursor-pointer ${utilityButtonBase}`}
            aria-label="Toggle Navigation Menu"
          >
            {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </header>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div
          onClick={() => setMobileMenuOpen(false)}
          className="fixed inset-0 z-30 bg-black/45 backdrop-blur-sm md:hidden flex flex-col justify-start pt-20 px-4 animate-fadeIn font-['Plus_Jakarta_Sans',sans-serif]"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className={`w-full max-w-sm mx-auto rounded-2xl p-5 border space-y-3 shadow-2xl ${
              is3DMode
                ? 'bg-[#faf6ee] border-[#231f1b]/15 text-[#231f1b]'
                : isLight2D
                ? 'bg-white border-neutral-200 text-neutral-900'
                : 'bg-[#121417] border-white/[0.1] text-[#f4f4f6]'
            }`}
          >
            <div
              className={`flex items-center justify-between pb-3 border-b text-xs ${
                is3DMode || isLight2D ? 'border-neutral-200/80' : 'border-white/[0.08]'
              }`}
            >
              <span className="font-semibold">Navigate</span>
              <span className="font-['JetBrains_Mono'] text-[11px] opacity-60">Sections</span>
            </div>

            <div className="grid grid-cols-1 gap-1 pt-1">
              {Object.entries(DISTRICT_COORDINATES).map(([key, item]) => {
                const isActive = activeDistrict === key
                const label = navLabels[key] || item.name

                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => handleNavClick(key)}
                    className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-left text-sm transition-colors cursor-pointer ${
                      isActive
                        ? is3DMode
                          ? 'bg-[#231f1b] text-[#faf6ee] font-semibold'
                          : isLight2D
                          ? 'bg-neutral-900 text-white font-semibold'
                          : 'bg-white/[0.14] text-white font-semibold'
                        : is3DMode
                        ? 'hover:bg-[#231f1b]/[0.06] text-[#4f473e]'
                        : isLight2D
                        ? 'hover:bg-neutral-100 text-neutral-700'
                        : 'hover:bg-white/[0.06] text-neutral-300'
                    }`}
                  >
                    <span>{label}</span>
                    <span className="font-['JetBrains_Mono'] text-[10px] opacity-60">
                      {item.code}
                    </span>
                  </button>
                )
              })}
            </div>

            {/* Mobile Sound & Music Quick Controls */}
            <div
              className={`pt-3 border-t flex items-center gap-2 ${
                is3DMode || isLight2D ? 'border-neutral-200/80' : 'border-white/[0.08]'
              }`}
            >
              <button
                type="button"
                onClick={() => {
                  toggleAudio()
                  setMobileMenuOpen(false)
                }}
                className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-xl text-xs font-medium border transition-colors ${utilityButtonBase}`}
              >
                {audioPlaying ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
                <span>{audioPlaying ? 'Sound On' : 'Muted'}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  toggleSpotifyVisible()
                  setMobileMenuOpen(false)
                }}
                className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-xl text-xs font-medium border transition-colors ${utilityButtonBase}`}
              >
                <svg className="w-3.5 h-3.5 fill-[#1db954]" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M12 0C5.373 0 0 5.373 0 12s5.373 12 12 12 12-5.373 12-12S18.627 0 12 0zm5.521 17.34c-.24.359-.66.48-1.021.24-2.82-1.74-6.36-2.101-10.561-1.141-.418.122-.779-.179-.899-.539-.12-.421.18-.78.54-.9 4.56-1.021 8.52-.6 11.64 1.32.42.18.48.66.301 1.02zm1.44-3.3c-.301.42-.841.6-1.262.3-3.239-1.98-8.159-2.58-11.939-1.38-.479.12-1.02-.12-1.14-.6-.12-.48.12-1.021.6-1.141C9.6 9.9 15 10.561 18.72 12.84c.361.181.54.78.241 1.2zm.12-3.36C15.24 8.4 8.82 8.16 5.16 9.301c-.6.179-1.2-.181-1.38-.721-.18-.601.18-1.2.72-1.381 4.26-1.26 11.28-1.02 15.721 1.621.539.3.719 1.02.419 1.56-.299.421-1.02.599-1.559.3z" />
                </svg>
                <span>Music</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
