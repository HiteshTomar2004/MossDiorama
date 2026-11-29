import React, { Suspense, useEffect } from 'react'
import { Canvas } from '@react-three/fiber'
import { usePortfolioStore } from '../../store/usePortfolioStore'
import { startSequential3DLoad } from '../../utils/sceneLoader'
import { CameraManager } from './CameraManager'
import { EnvironmentTerrain } from './EnvironmentTerrain'
import { RiverWater } from './RiverWater'
import { WoodenFootbridge } from './WoodenFootbridge'
import { Campfire } from './Campfire'
import { CharacterCat } from './CharacterCat'
import { DistrictProjects } from './DistrictProjects'
import { DistrictResume } from './DistrictResume'
import { DistrictBlog } from './DistrictBlog'
import { DistrictContact } from './DistrictContact'
import { InteractiveLeaves } from './InteractiveLeaves'
import { ForestTrees } from './ForestTrees'
import { ForestFlora } from './ForestFlora'
import { InstancedMeadowGrass } from './InstancedMeadowGrass'
import { ParticlesSpores } from './ParticlesSpores'
import { LandmarkRobots } from './robots/LandmarkRobots'
import { WorldFauna } from './fauna/WorldFauna'
import { DirectionalSignboards } from './DirectionalSignboards'
import { MonolithPond } from './MonolithPond'
import { VinylTurntable } from './VinylTurntable'
import { JammingRobot } from './robots/JammingRobot'
import { LandmarkProximityManager } from './LandmarkProximityManager'
import { NoticeBoard2D } from './NoticeBoard2D'
import { WorldBoundaryClouds } from './WorldBoundaryClouds'
import { SusanooGuardian } from './SusanooGuardian'

const STAGE_ORDER = {
  cat: 0,
  clearing: 1,
  forest: 2,
  landmarks: 3,
  ready: 4,
}

export const WorldScene = () => {
  const catReady = usePortfolioStore((s) => s.catReady)
  const loadStage = usePortfolioStore((s) => s.loadStage)
  const loadProgress = usePortfolioStore((s) => s.loadProgress)
  const loadLabel = usePortfolioStore((s) => s.loadLabel)

  useEffect(() => {
    startSequential3DLoad()
  }, [])

  const stageIdx = STAGE_ORDER[loadStage] ?? 0
  const showClearing = stageIdx >= STAGE_ORDER.forest
  const showForest = stageIdx >= STAGE_ORDER.landmarks
  const showLandmarks = stageIdx >= STAGE_ORDER.ready

  return (
    <div
      className="fixed inset-0 w-full h-full bg-[#e6dfd1] overflow-hidden"
      onContextMenu={(e) => e.preventDefault()}
    >
      <Canvas
        camera={{ position: [14, 18, 14], fov: 28 }}
        dpr={[1, 1]}
        gl={{ antialias: true, alpha: false, powerPreference: 'high-performance' }}
      >
        {/* Soft Pale Parchment Watercolor Atmosphere & Fog */}
        <color attach="background" args={['#e6dfd1']} />
        <fog attach="fog" args={['#e6dfd1', 65, 235]} />

        {/* Luminous Warm Ambient & Daylight */}
        <ambientLight intensity={1.25} color="#fff9ee" />
        <directionalLight
          position={[45, 80, 35]}
          intensity={1.45}
          color="#fffcf2"
        />
        <hemisphereLight
          color="#ffffff"
          groundColor="#dcd5c7"
          intensity={0.45}
        />

        <Suspense fallback={null}>
          {/* Stage 1: Cat & Terrain mount first as soon as Cat sprites finish loading */}
          {catReady && (
            <>
              <CameraManager />
              <EnvironmentTerrain />
              <CharacterCat position={[1.8, 0, 0.8]} />
            </>
          )}

          {/* Stage 2: Immediate Spawn Clearing (Campfire, Signboards, River, Bridge) */}
          {showClearing && (
            <>
              <RiverWater />
              <WoodenFootbridge
                position={[30, 0, -26.5]}
                rotation={[0, 1.31, 0]}
                length={15.5}
                width={6.4}
              />
              <Campfire position={[0, 0, 0]} />
              <NoticeBoard2D position={[4.4, 0, 6.6]} />
              <DirectionalSignboards />
              <InteractiveLeaves />
            </>
          )}

          {/* Stage 3: Meadow Grass, Forest Trees, Flora & Perimeter Clouds */}
          {showForest && (
            <>
              <InstancedMeadowGrass />
              <ForestTrees />
              <ForestFlora />
              <ParticlesSpores />
              <WorldBoundaryClouds />
            </>
          )}

          {/* Stage 4: Distant Landmarks, Robots, Lake & Wildlife */}
          {showLandmarks && (
            <>
              <LandmarkProximityManager />
              <MonolithPond position={[101.5, 0, -77.0]} />
              <SusanooGuardian position={[106.5, 0, -86.0]} />
              <VinylTurntable position={[102.3, 0, -66.7]} />
              <JammingRobot position={[100.2, 0, -66.0]} />

              <DistrictProjects position={[28, 0, -98]} />
              <DistrictBlog position={[-108, 0, -34]} />
              <DistrictResume position={[-100, 0, 80]} />
              <DistrictContact position={[86, 0, 88]} />

              <LandmarkRobots />
              <WorldFauna />
            </>
          )}
        </Suspense>
      </Canvas>

      {/* Initial Cat-Priority Preloader Overlay (vanishes the instant cat sprites decode) */}
      {!catReady && (
        <div
          role="status"
          aria-live="polite"
          className="fixed inset-0 z-30 flex flex-col items-center justify-center bg-[#e6dfd1] text-neutral-900 pointer-events-none select-none"
        >
          <div className="w-56 space-y-3 text-center">
            <p className="font-['Instrument_Serif'] text-2xl tracking-tight text-neutral-800">
              Moss Diorama
            </p>
            <div className="h-[2px] w-full bg-neutral-900/10 rounded-full overflow-hidden">
              <div
                className="h-full bg-neutral-800 transition-all duration-300 ease-out"
                style={{ width: `${Math.max(loadProgress, 12)}%` }}
              />
            </div>
            <p className="font-['JetBrains_Mono'] text-[11px] text-neutral-500">
              {loadLabel}
            </p>
          </div>
        </div>
      )}

      {/* Non-blocking subtle corner progress while Stages 2–4 stream sequentially */}
      {catReady && !showLandmarks && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 left-5 z-30 pointer-events-none select-none flex items-center space-x-2.5 px-3 py-1.5 rounded-lg bg-[#faf7f0]/90 border border-neutral-900/10 shadow-sm text-neutral-700"
        >
          <span className="inline-block w-1.5 h-1.5 rounded-full bg-amber-600 animate-pulse" />
          <span className="font-['JetBrains_Mono'] text-[11px] tracking-tight">
            {loadLabel} ({loadProgress}%)
          </span>
        </div>
      )}

      {/* Soft Luminous Parchment Vignette */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_72%,rgba(145,130,110,0.18)_100%)]" />
    </div>
  )
}

export default WorldScene
