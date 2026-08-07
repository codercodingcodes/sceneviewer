export type BodyShape = 'box' | 'sphere' | 'cylinder'

export type SpawnedBody = {
  id: string
  shape: BodyShape
  position: [number, number, number]
  color: string
}

export type SimControls = {
  gravity: number
  paused: boolean
  shape: BodyShape
  impulseStrength: number
  resetKey: number
}

export const BODY_COLORS = [
  '#e85d4c',
  '#f0a202',
  '#2a9d8f',
  '#4cc9f0',
  '#f72585',
  '#b5179e',
]
