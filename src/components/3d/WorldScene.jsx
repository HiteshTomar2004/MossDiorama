import React, { Suspense, useRef } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { usePortfolioStore } from '../../store/usePortfolioStore'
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

// This mounts inside the same Suspense boundary as the final group of assets.
// The second frame callback means the complete scene has had a render pass.
function FirstWorldFrame({ onReady }) {
  const frames = useRef(0)
  useFrame(() => {
    if (++frames.current === 2) onReady()
  })
  return null
}

export const WorldScene = ({ onReady }) => {
  const catReady = usePortfolioStore((s) => s.catReady)
  const loadStage = usePortfolioStore((s) => s.loadStage)

  const stageIdx = STAGE_ORDER[loadStage] ?? 0
  const showClearing = stageIdx >= STAGE_ORDER.forest
  const showForest = stageIdx >= STAGE_ORDER.landmarks
  const showLandmarks = stageIdx >= STAGE_ORDER.ready

  return (
    <div
      className="fixed isolate inset-0 w-full h-full bg-[#e6dfd1] overflow-hidden"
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
              <FirstWorldFrame onReady={onReady}/>
            </>
          )}
        </Suspense>
      </Canvas>

      {/* Soft Luminous Parchment Vignette */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_72%,rgba(145,130,110,0.18)_100%)]" />
    </div>
  )
}

export default WorldScene
