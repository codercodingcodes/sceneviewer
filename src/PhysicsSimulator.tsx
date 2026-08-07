import { Suspense, useMemo, useState, type CSSProperties } from 'react'
import { Canvas } from '@react-three/fiber'
import { Environment, OrbitControls } from '@react-three/drei'
import { Physics } from '@react-three/rapier'
import { Dominoes } from './physics/Dominoes'
import { AsciiScene } from './scenes/AsciiScene'

type DemoId = 'dominoes' | 'ascii'

type Demo = {
  id: DemoId
  title: string
  description: string
  accent: string
  camera: { position: [number, number, number]; fov: number }
  tip: string
  kind: 'physics' | 'shader'
}

const demos: Demo[] = [
  {
    id: 'dominoes',
    title: 'Dominoes',
    description: 'Tip the chain and watch the cascade.',
    accent: '#f72585',
    camera: { position: [0, 6, 12], fov: 40 },
    tip: 'Gently nudge the starter ball into the first tile',
    kind: 'physics',
  },
  {
    id: 'ascii',
    title: 'ASCII Shader',
    description: 'A torus knot rendered through an ASCII post-process shader.',
    accent: '#4ade80',
    camera: { position: [0, 1.5, 7], fov: 42 },
    tip: 'Orbit to explore · tweak cell size for denser glyphs',
    kind: 'shader',
  },
]

export function PhysicsSimulator() {
  const [activeId, setActiveId] = useState<DemoId>('ascii')
  const [gravity, setGravity] = useState(9.81)
  const [paused, setPaused] = useState(false)
  const [impulse, setImpulse] = useState(8)
  const [resetKey, setResetKey] = useState(0)
  const [cellSize, setCellSize] = useState(12)
  const [invert, setInvert] = useState(false)

  const demo = useMemo(
    () => demos.find((d) => d.id === activeId) ?? demos[0],
    [activeId],
  )
  const isPhysics = demo.kind === 'physics'

  const switchDemo = (id: DemoId) => {
    setActiveId(id)
    setResetKey((k) => k + 1)
    setPaused(false)
  }

  return (
    <div className="viewer">
      <Canvas
        key={activeId}
        shadows
        camera={{ position: demo.camera.position, fov: demo.camera.fov }}
        dpr={[1, 1.75]}
        gl={{ antialias: true }}
      >
        <Suspense fallback={null}>
          {isPhysics ? (
            <Physics gravity={[0, -gravity, 0]} paused={paused} key={resetKey}>
              {activeId === 'dominoes' && (
                <Dominoes impulseStrength={impulse} resetKey={resetKey} />
              )}
            </Physics>
          ) : (
            <AsciiScene cellSize={cellSize} invert={invert} />
          )}
          {isPhysics && <Environment preset="warehouse" />}
          <OrbitControls
            makeDefault
            enablePan
            minDistance={3}
            maxDistance={28}
            maxPolarAngle={Math.PI / 2.05}
          />
        </Suspense>
      </Canvas>

      <aside className="panel" style={{ '--accent': demo.accent } as CSSProperties}>
        <header className="panel-header">
          <p className="eyebrow">{isPhysics ? 'Physics Lab' : 'Shader Lab'}</p>
          <h1>{demo.title}</h1>
          <p className="desc">{demo.description}</p>
          <p className="tip">{demo.tip}</p>
        </header>

        <nav className="scene-list" aria-label="Demos">
          {demos.map((d, i) => (
            <button
              key={d.id}
              type="button"
              className={`scene-btn${d.id === activeId ? ' active' : ''}`}
              onClick={() => switchDemo(d.id)}
              style={{ '--btn-accent': d.accent } as CSSProperties}
            >
              <span className="scene-index">{String(i + 1).padStart(2, '0')}</span>
              <span className="scene-title">{d.title}</span>
            </button>
          ))}
        </nav>

        <div className="controls">
          {isPhysics ? (
            <>
              <label className="control">
                <span>Gravity {gravity.toFixed(1)}</span>
                <input
                  type="range"
                  min={0}
                  max={25}
                  step={0.1}
                  value={gravity}
                  onChange={(e) => setGravity(Number(e.target.value))}
                />
              </label>

              <label className="control">
                <span>Impulse {impulse.toFixed(0)}</span>
                <input
                  type="range"
                  min={1}
                  max={30}
                  step={1}
                  value={impulse}
                  onChange={(e) => setImpulse(Number(e.target.value))}
                />
              </label>
            </>
          ) : (
            <>
              <label className="control">
                <span>Cell size {cellSize}</span>
                <input
                  type="range"
                  min={4}
                  max={24}
                  step={1}
                  value={cellSize}
                  onChange={(e) => setCellSize(Number(e.target.value))}
                />
              </label>

              <button
                type="button"
                className={`chip${invert ? ' active' : ''}`}
                onClick={() => setInvert((v) => !v)}
              >
                {invert ? 'Inverted' : 'Invert colors'}
              </button>
            </>
          )}
        </div>

        <footer className="panel-footer">
          {isPhysics ? (
            <>
              <button
                type="button"
                className="nav-btn"
                onClick={() => setPaused((p) => !p)}
              >
                {paused ? 'Resume' : 'Pause'}
              </button>
              <button
                type="button"
                className="nav-btn"
                onClick={() => setResetKey((k) => k + 1)}
              >
                Reset
              </button>
            </>
          ) : (
            <button
              type="button"
              className="nav-btn"
              onClick={() => {
                setCellSize(12)
                setInvert(false)
              }}
            >
              Reset shader
            </button>
          )}
        </footer>
      </aside>
    </div>
  )
}
