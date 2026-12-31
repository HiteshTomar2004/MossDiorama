import { Component, Suspense, lazy, useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { ArrowLeft, Box } from 'lucide-react'
import { usePortfolioStore } from '../../store/usePortfolioStore'
import { NavigationHeader } from '../hud/NavigationHeader'
import { StripText } from './PaperLandscape'
import { CatLeap } from './CatLeap'
import './entry.css'

const WorldScene = lazy(() => import('../3d/WorldScene'))

// Catch WebGL initialization and lazy chunk errors without losing the 2D page.
class SceneBoundary extends Component {
  state = { failed: false }
  static getDerivedStateFromError() { return { failed: true } }
  componentDidCatch(error) { this.props.onError(error) }
  render() { return this.state.failed ? null : this.props.children }
}

function Arrival({ ready, failure, retry, landed, onLanded }) {
  const origin = usePortfolioStore(s => s.entryOrigin)
  const dark = usePortfolioStore(s => s.is2DDarkMode)
  const back = usePortfolioStore(s => s.toggle3DMode)
  const progress = usePortfolioStore(s => s.loadProgress)
  const label = usePortfolioStore(s => s.loadLabel)
  const strip = useRef(null)
  const [reduced] = useState(() => matchMedia('(prefers-reduced-motion: reduce)').matches)
  const leaving = ready && landed && !failure

  useLayoutEffect(() => {
    if (!origin || reduced) return
    const platform = strip.current.getBoundingClientRect()
    const dx = origin.x - (platform.left + platform.width / 2)
    const dy = origin.y - (platform.top + platform.height / 2)
    const slide = strip.current.animate([
      { transform: `translate(${dx}px,${dy}px) rotate(${origin.angle}rad) scale(${origin.width / platform.width})` },
      { transform: 'translate(0,0) rotate(0) scale(1)' },
    ], { duration: 650, easing: 'cubic-bezier(.25,.75,.2,1)' })
    return () => slide.cancel()
  }, [origin, reduced])

  useEffect(() => {
    if (!leaving) return
    const timer = setTimeout(() => usePortfolioStore.setState({ worldVisible: true }),
      matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 450)
    return () => clearTimeout(timer)
  }, [leaving])

  return (
    <div className={'arrival folio' + (dark ? ' night' : '')} data-leaving={leaving} data-landed={landed} data-direct={!origin}>
      <div className="arrival-sky" aria-hidden="true"/>
      <button className="arrival-back" onClick={() => back()}><ArrowLeft size={17}/> 2D portfolio</button>
      <div className="arrival-center">
        <CatLeap origin={origin} onLanded={onLanded} reduced={reduced}/>
        <div ref={strip} className="world-strip arrival-strip" role="progressbar" aria-label="Loading Moss Diorama"
          aria-valuenow={ready ? 100 : progress}>
          <span className="arrival-original"><StripText/></span>
          <span className="arrival-readout">
            <Box strokeWidth={1.5}/> Moss Diorama <small>{failure ? '!' : (ready ? 100 : progress) + '%'}</small>
          </span>
          <span className="arrival-meter" style={{ transform: 'scaleX(' + (ready ? 1 : progress / 100) + ')' }}/>
        </div>
        <div className="arrival-caption" role="status">
          {failure ? <>Couldn’t load the world. <button onClick={retry}>Try again</button></> :
            ready ? 'Welcome to the woods.' : label}
        </div>
      </div>
    </div>
  )
}

export function WorldEntry() {
  const visible = usePortfolioStore(s => s.worldVisible)
  const [landed, setLanded] = useState(false)
  const onLanded = useCallback(() => setLanded(true), [])
  const [ready, setReady] = useState(false)
  const [failure, setFailure] = useState(null)
  const onReady = useCallback(() => setReady(true), [])

  // Start image requests now. WebGL initialization and the first scene build
  // stay off the animation's critical path, including on a warm cache.
  useEffect(() => {
    if (failure) return
    let active = true
    import('../../utils/sceneLoader')
      .then(loader => loader.startSequential3DLoad())
      .catch(error => { if (active) setFailure(error) })
    return () => { active = false }
  }, [failure])

  function retry() {
    if (failure === 'scene') {
      location.reload()
      return
    }
    setFailure(null)
  }

  return <>
    {landed && !failure && (
      <div inert={!visible} className={visible ? undefined : 'preparing-scene'}>
        <SceneBoundary onError={() => setFailure('scene')}>
          <Suspense fallback={null}>
            <WorldScene onReady={onReady}/>
          </Suspense>
        </SceneBoundary>
      </div>
    )}
    {visible && !failure ? <NavigationHeader/> : <Arrival ready={ready} failure={failure} retry={retry} landed={landed} onLanded={onLanded}/>}
  </>
}
