import { useEffect, useMemo, useRef } from 'react'
import { useFBX, useAnimations, Center } from '@react-three/drei'
import { clone } from 'three/examples/jsm/utils/SkeletonUtils.js'
import type { Group } from 'three'
import * as THREE from 'three'

type FbxSceneProps = {
  playing: boolean
}

function Dancer({ playing }: { playing: boolean }) {
  const group = useRef<Group>(null)
  const fbx = useFBX('/silly-dancing.fbx')
  const model = useMemo(() => clone(fbx), [fbx])
  const { actions, names } = useAnimations(fbx.animations, group)

  useEffect(() => {
    model.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) {
        const mesh = child as THREE.Mesh
        mesh.castShadow = true
        mesh.receiveShadow = true
      }
    })
  }, [model])

  useEffect(() => {
    const name = names[0]
    const action = name ? actions[name] : undefined
    if (!action) return

    action.reset().fadeIn(0.2).play()
    action.paused = !playing

    return () => {
      action.fadeOut(0.15).stop()
    }
  }, [actions, names])

  useEffect(() => {
    const name = names[0]
    const action = name ? actions[name] : undefined
    if (!action) return
    action.paused = !playing
  }, [playing, actions, names])

  return (
    <Center top>
      <primitive ref={group} object={model} scale={0.01} />
    </Center>
  )
}

export function FbxScene({ playing }: FbxSceneProps) {
  return (
    <>
      <color attach="background" args={['#0b0d14']} />
      <ambientLight intensity={0.45} />
      <directionalLight
        position={[5, 10, 4]}
        intensity={1.6}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-far={40}
        shadow-camera-left={-8}
        shadow-camera-right={8}
        shadow-camera-top={8}
        shadow-camera-bottom={-8}
      />
      <pointLight position={[-4, 3, -2]} intensity={16} color="#7dd3fc" />
      <hemisphereLight args={['#e2e8f0', '#1e293b', 0.35]} />

      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <circleGeometry args={[5, 48]} />
        <meshStandardMaterial color="#151821" roughness={0.9} />
      </mesh>

      <Dancer playing={playing} />
    </>
  )
}
