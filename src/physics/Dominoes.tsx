import { BODY_COLORS } from './types'
import { ArenaFloor, ArenaWalls, InteractiveBody, SceneLights } from './shared'

type DominoesProps = {
  impulseStrength: number
  resetKey: number
}

export function Dominoes({ impulseStrength, resetKey }: DominoesProps) {
  const count = 18
  const softImpulse = impulseStrength * 0.22
  const dominos = Array.from({ length: count }, (_, i) => ({
    position: [-6 + i * 0.7, 0.55, 0] as [number, number, number],
    color: BODY_COLORS[i % BODY_COLORS.length],
  }))

  return (
    <>
      <SceneLights />
      <ArenaFloor />
      <ArenaWalls />
      {dominos.map((d, i) => (
        <InteractiveBody
          key={`${resetKey}-dom-${i}`}
          shape="box"
          position={d.position}
          color={d.color}
          impulseStrength={softImpulse}
          boxArgs={[0.18, 1.1, 0.55]}
          restitution={0.02}
          friction={0.45}
          density={0.6}
        />
      ))}
      <InteractiveBody
        key={`starter-${resetKey}`}
        shape="sphere"
        position={[-7.4, 0.5, 0]}
        color="#f8fafc"
        impulseStrength={softImpulse * 1.2}
        size={0.55}
        density={0.9}
        restitution={0.15}
      />
    </>
  )
}
