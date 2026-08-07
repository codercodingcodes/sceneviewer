import { useRef } from 'react'
import { RigidBody, type RapierRigidBody } from '@react-three/rapier'
import type { ThreeEvent } from '@react-three/fiber'
import type { BodyShape } from './types'

type InteractiveBodyProps = {
  shape: BodyShape
  position: [number, number, number]
  color: string
  impulseStrength: number
  size?: number
  /** Override box dimensions [w, h, d] when shape is box */
  boxArgs?: [number, number, number]
  rotation?: [number, number, number]
  restitution?: number
  friction?: number
  density?: number
}

function Geometry({
  shape,
  size,
  boxArgs,
}: {
  shape: BodyShape
  size: number
  boxArgs?: [number, number, number]
}) {
  if (shape === 'sphere') return <sphereGeometry args={[size * 0.5, 24, 24]} />
  if (shape === 'cylinder')
    return <cylinderGeometry args={[size * 0.35, size * 0.35, size, 24]} />
  const [w, h, d] = boxArgs ?? [size, size, size]
  return <boxGeometry args={[w, h, d]} />
}

export function InteractiveBody({
  shape,
  position,
  color,
  impulseStrength,
  size = 0.7,
  boxArgs,
  rotation,
  restitution = 0.45,
  friction = 0.6,
  density = 1,
}: InteractiveBodyProps) {
  const body = useRef<RapierRigidBody>(null)

  const punch = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation()
    const rb = body.current
    if (!rb) return
    const dir = e.point.clone().sub(e.ray.origin).normalize()
    rb.applyImpulse(
      {
        x: dir.x * impulseStrength,
        y: Math.max(0.3, dir.y) * impulseStrength * 0.6,
        z: dir.z * impulseStrength,
      },
      true,
    )
  }

  return (
    <RigidBody
      ref={body}
      position={position}
      rotation={rotation}
      colliders={shape === 'sphere' ? 'ball' : shape === 'cylinder' ? 'hull' : 'cuboid'}
      restitution={restitution}
      friction={friction}
      density={density}
      linearDamping={0.15}
      angularDamping={0.2}
    >
      <mesh castShadow receiveShadow onPointerDown={punch} onClick={(e) => e.stopPropagation()}>
        <Geometry shape={shape} size={size} boxArgs={boxArgs} />
        <meshStandardMaterial color={color} roughness={0.35} metalness={0.15} />
      </mesh>
    </RigidBody>
  )
}

export function ArenaFloor({
  onSpawn,
}: {
  onSpawn?: (point: [number, number, number]) => void
}) {
  return (
    <RigidBody type="fixed" colliders="cuboid" friction={0.9} restitution={0.1}>
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, -0.05, 0]}
        receiveShadow
        onClick={(e) => {
          e.stopPropagation()
          if (!onSpawn) return
          onSpawn([e.point.x, 1.2, e.point.z])
        }}
      >
        <boxGeometry args={[24, 24, 0.1]} />
        <meshStandardMaterial color="#1c1f2a" roughness={0.85} />
      </mesh>
    </RigidBody>
  )
}

export function ArenaWalls() {
  const wall = (
    pos: [number, number, number],
    size: [number, number, number],
  ) => (
    <RigidBody type="fixed" colliders="cuboid" position={pos} friction={0.4}>
      <mesh castShadow receiveShadow>
        <boxGeometry args={size} />
        <meshStandardMaterial color="#252a38" transparent opacity={0.35} />
      </mesh>
    </RigidBody>
  )

  return (
    <>
      {wall([0, 1.5, -12], [24, 3, 0.3])}
      {wall([0, 1.5, 12], [24, 3, 0.3])}
      {wall([-12, 1.5, 0], [0.3, 3, 24])}
      {wall([12, 1.5, 0], [0.3, 3, 24])}
    </>
  )
}

export function SceneLights() {
  return (
    <>
      <color attach="background" args={['#0a0c12']} />
      <ambientLight intensity={0.35} />
      <directionalLight
        position={[6, 12, 4]}
        intensity={1.5}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-far={40}
        shadow-camera-left={-15}
        shadow-camera-right={15}
        shadow-camera-top={15}
        shadow-camera-bottom={-15}
      />
      <pointLight position={[-4, 6, -2]} intensity={20} color="#7dd3fc" />
    </>
  )
}
