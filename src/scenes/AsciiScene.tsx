import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { EffectComposer, ASCII } from '@react-three/postprocessing'
import type { Group } from 'three'

function AsciiSubject() {
  const group = useRef<Group>(null)
  const knot = useRef<Group>(null)

  const satellites = useMemo(
    () =>
      Array.from({ length: 8 }, (_, i) => {
        const angle = (i / 8) * Math.PI * 2
        return {
          position: [Math.cos(angle) * 2.6, Math.sin(angle * 1.5) * 0.8, Math.sin(angle) * 2.6] as [
            number,
            number,
            number,
          ],
          scale: 0.25 + (i % 3) * 0.08,
          speed: 0.4 + i * 0.05,
        }
      }),
    [],
  )

  useFrame((state) => {
    const t = state.clock.elapsedTime
    if (group.current) {
      group.current.rotation.y = t * 0.25
      group.current.rotation.x = Math.sin(t * 0.35) * 0.15
    }
    if (knot.current) {
      knot.current.rotation.x = t * 0.4
      knot.current.rotation.z = t * 0.25
    }
  })

  return (
    <group ref={group}>
      <group ref={knot}>
        <mesh castShadow>
          <torusKnotGeometry args={[1, 0.32, 180, 24]} />
          <meshStandardMaterial color="#e2e8f0" roughness={0.25} metalness={0.55} />
        </mesh>
      </group>

      {satellites.map((s, i) => (
        <mesh key={i} position={s.position} scale={s.scale} castShadow>
          <boxGeometry args={[1, 1, 1]} />
          <meshStandardMaterial color="#94a3b8" roughness={0.4} metalness={0.3} />
        </mesh>
      ))}

      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -2.2, 0]} receiveShadow>
        <circleGeometry args={[6, 48]} />
        <meshStandardMaterial color="#111827" roughness={0.9} />
      </mesh>
    </group>
  )
}

type AsciiSceneProps = {
  cellSize: number
  invert: boolean
}

export function AsciiScene({ cellSize, invert }: AsciiSceneProps) {
  return (
    <>
      <color attach="background" args={['#000000']} />
      <ambientLight intensity={0.35} />
      <directionalLight position={[4, 6, 3]} intensity={1.6} castShadow />
      <pointLight position={[-3, 2, -2]} intensity={18} color="#67e8f9" />
      <pointLight position={[2, -1, 3]} intensity={12} color="#f472b6" />

      <AsciiSubject />

      <EffectComposer key={`${cellSize}-${invert}`}>
        <ASCII
          characters=" .:-+*=%@#"
          fontSize={54}
          cellSize={cellSize}
          color="#4ade80"
          invert={invert}
        />
      </EffectComposer>
    </>
  )
}
