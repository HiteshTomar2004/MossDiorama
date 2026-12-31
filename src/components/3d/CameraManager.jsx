import React, { useRef } from 'react'
import { OrbitControls } from '@react-three/drei'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { CAT_SPAWN, catLivePos } from '../../store/usePortfolioStore'

const _catVec = new THREE.Vector3()
const _prevTarget = new THREE.Vector3()
const _deltaShift = new THREE.Vector3()

export const CameraManager = () => {
  const controlsRef = useRef()
  const { camera } = useThree()
  const isInitializedRef = useRef(false)

  useFrame((_, delta) => {
    if (!controlsRef.current) return

    // Read zero-allocation live cat position directly
    const catX = Number.isFinite(catLivePos[0]) ? catLivePos[0] : CAT_SPAWN[0]
    const catZ = Number.isFinite(catLivePos[2]) ? catLivePos[2] : CAT_SPAWN[2]
    _catVec.set(catX, 0, catZ)
    const target = controlsRef.current.target

    // Auto-recover if camera or target ever has NaN coordinates
    if (!Number.isFinite(camera.position.x) || !Number.isFinite(target.x)) {
      target.set(catX, 0, catZ)
      camera.position.set(catX + 12.0, 18.0, catZ + 12.8)
      camera.lookAt(target)
      controlsRef.current.update()
      return
    }

    if (!isInitializedRef.current) {
      // First frame initialization: default to exact angle centered on cat
      isInitializedRef.current = true
      target.copy(_catVec)
      camera.position.set(_catVec.x + 12.0, 18.0, _catVec.z + 12.8)
      camera.lookAt(target)
      controlsRef.current.update()
      return
    }

    // Measure target shift and apply identical shift to camera.position
    // so the camera smoothly tracks the cat at constant distance & angle!
    _prevTarget.copy(target)
    const lerpFactor = Math.min(1.0, 4.5 * delta)
    target.lerp(_catVec, lerpFactor)

    _deltaShift.copy(target).sub(_prevTarget)
    camera.position.add(_deltaShift)

    // Safety distance recovery: if camera is ever pulled or glitched beyond visible bounds
    const distToTarget = camera.position.distanceTo(target)
    if (distToTarget > 52 || distToTarget < 5) {
      camera.position.set(_catVec.x + 12.0, 18.0, _catVec.z + 12.8)
      target.copy(_catVec)
    }

    controlsRef.current.update()
  })

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      target={CAT_SPAWN}
      enableDamping
      dampingFactor={0.08}
      enablePan={false}
      minDistance={8}
      maxDistance={48} // Never zoom out into the fog!
      minPolarAngle={0.08} // Prevent gimbal flipping at exact vertical zenith
      maxPolarAngle={Math.PI / 2 - 0.06} // Strict clamp (~86.5°): camera can NEVER orbit under base terrain!
      mouseButtons={{
        LEFT: null, // Left click is reserved for walking/steering the cat!
        MIDDLE: null, // Middle click disabled to prevent camera loss
        RIGHT: THREE.MOUSE.ROTATE, // Right click rotates/orbits the camera freely around cat
      }}
      touches={{
        ONE: null, // Touch one finger is for walking the cat
        TWO: THREE.TOUCH.DOLLY_ROTATE,
      }}
    />
  )
}
