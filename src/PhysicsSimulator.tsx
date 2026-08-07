import {
  Suspense,
  useCallback,
  useEffect,
  useMemo,
  useState,
  type CSSProperties,
} from 'react'
import { Canvas } from '@react-three/fiber'
import { Environment, OrbitControls } from '@react-three/drei'
import { Physics } from '@react-three/rapier'
import { Dominoes } from './physics/Dominoes'
import { AsciiScene } from './scenes/AsciiScene'
import { FbxScene } from './scenes/FbxScene'

type DemoId = 'dominoes' | 'ascii' | 'fbx'

type Demo = {
  id: DemoId
  title: string
  accent: string
  camera: { position: [number, number, number]; fov: number }
  kind: 'physics' | 'shader' | 'model'
}

const CELL_MIN = 5
const CELL_MAX = 48

const demos: Demo[] = [
  {
    id: 'dominoes',
    title: 'Dominoes',
    accent: '#f72585',
    camera: { position: [0, 6, 12], fov: 40 },
    kind: 'physics',
  },
  {
    id: 'ascii',
    title: 'ASCII Shader',
    accent: '#4ade80',
    camera: { position: [0, 1.5, 7], fov: 42 },
    kind: 'shader',
  },
  {
    id: 'fbx',
    title: 'FBX Dance',
    accent: '#60a5fa',
    camera: { position: [0, 1.4, 3.2], fov: 40 },
    kind: 'model',
  },
]

function clampCellSize(value: number) {
  return Math.min(CELL_MAX, Math.max(CELL_MIN, Math.round(value)))
}

function SceneReady({ onReady }: { onReady: () => void }) {
  useEffect(() => {
    const id = requestAnimationFrame(() => onReady())
    return () => cancelAnimationFrame(id)
  }, [onReady])
  return null
}

function eyebrowFor(kind: Demo['kind']) {
  if (kind === 'physics') return 'Physics Lab'
  if (kind === 'shader') return 'Shader Lab'
  return 'Animation Lab'
}

export function PhysicsSimulator() {
  const [activeId, setActiveId] = useState<DemoId>('ascii')
  const [gravity, setGravity] = useState(9.81)
  const [paused, setPaused] = useState(false)
  const [impulse, setImpulse] = useState(8)
  const [resetKey, setResetKey] = useState(0)
  const [cellSize, setCellSize] = useState(12)
  const [cellInput, setCellInput] = useState('12')
  const [invert, setInvert] = useState(false)
  const [animPlaying, setAnimPlaying] = useState(true)
  const [loading, setLoading] = useState(true)
  const [panelOpen, setPanelOpen] = useState(true)

  const demo = useMemo(
    () => demos.find((d) => d.id === activeId) ?? demos[0],
    [activeId],
  )

  const handleReady = useCallback(() => setLoading(false), [])

  const switchDemo = (id: DemoId) => {
    setLoading(true)
    setActiveId(id)
    setResetKey((k) => k + 1)
    setPaused(false)
    setAnimPlaying(true)
  }

  const commitCellSize = (raw: string) => {
    const parsed = Number(raw)
    if (!Number.isFinite(parsed)) {
      setCellInput(String(cellSize))
      return
    }
    const next = clampCellSize(parsed)
    setCellSize(next)
    setCellInput(String(next))
  }

  return (
    <div className="viewer" style={{ '--accent': demo.accent } as CSSProperties}>
      <Canvas
        key={activeId}
        shadows
        camera={{ position: demo.camera.position, fov: demo.camera.fov }}
        dpr={[1, 1.75]}
        gl={{ antialias: true }}
      >
        <Suspense fallback={null}>
          <SceneReady key={`${activeId}-${resetKey}`} onReady={handleReady} />
          {demo.kind === 'physics' && (
            <Physics gravity={[0, -gravity, 0]} paused={paused} key={resetKey}>
              {activeId === 'dominoes' && (
                <Dominoes impulseStrength={impulse} resetKey={resetKey} />
              )}
            </Physics>
          )}
          {demo.kind === 'shader' && (
            <AsciiScene cellSize={cellSize} invert={invert} />
          )}
          {demo.kind === 'model' && (
            <FbxScene key={resetKey} playing={animPlaying} />
          )}
          {(demo.kind === 'physics' || demo.kind === 'model') && (
            <Environment preset="warehouse" />
          )}
          <OrbitControls
            makeDefault
            enablePan
            minDistance={1.5}
            maxDistance={28}
            maxPolarAngle={Math.PI / 2.05}
            target={demo.kind === 'model' ? [0, 0.9, 0] : [0, 0, 0]}
          />
        </Suspense>
      </Canvas>

      {loading && (
        <div className="loading-screen" aria-live="polite" aria-busy="true">
          <div className="loading-inner">
            <span className="loading-glyph">#</span>
            <p>Loading scene</p>
          </div>
        </div>
      )}

      {!panelOpen && (
        <button
          type="button"
          className="panel-toggle"
          onClick={() => setPanelOpen(true)}
          aria-label="Open controls"
          title="Open controls"
        >
          ☰
        </button>
      )}

      <aside className={`panel${panelOpen ? '' : ' collapsed'}`} aria-hidden={!panelOpen}>
        <header className="panel-header">
          <div className="panel-header-row">
            <div>
              <p className="eyebrow">{eyebrowFor(demo.kind)}</p>
              <h1>{demo.title}</h1>
            </div>
            <button
              type="button"
              className="panel-collapse"
              onClick={() => setPanelOpen(false)}
              aria-label="Collapse controls"
              title="Collapse"
            >
              ×
            </button>
          </div>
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
          {demo.kind === 'physics' && (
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
          )}

          {demo.kind === 'shader' && (
            <>
              <label className="control">
                <span>
                  Cell size ({CELL_MIN}–{CELL_MAX})
                </span>
                <input
                  className="number-input"
                  type="number"
                  min={CELL_MIN}
                  max={CELL_MAX}
                  step={1}
                  value={cellInput}
                  onChange={(e) => setCellInput(e.target.value)}
                  onBlur={() => commitCellSize(cellInput)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      commitCellSize(cellInput)
                      ;(e.target as HTMLInputElement).blur()
                    }
                  }}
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

          {demo.kind === 'model' && (
            <p className="control-hint">Playing: silly-dancing.fbx</p>
          )}
        </div>

        <footer className="panel-footer">
          {demo.kind === 'physics' && (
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
                onClick={() => {
                  setLoading(true)
                  setResetKey((k) => k + 1)
                }}
              >
                Reset
              </button>
            </>
          )}

          {demo.kind === 'shader' && (
            <button
              type="button"
              className="nav-btn"
              onClick={() => {
                setCellSize(12)
                setCellInput('12')
                setInvert(false)
              }}
            >
              Reset shader
            </button>
          )}

          {demo.kind === 'model' && (
            <>
              <button
                type="button"
                className="nav-btn"
                onClick={() => setAnimPlaying((p) => !p)}
              >
                {animPlaying ? 'Pause' : 'Play'}
              </button>
              <button
                type="button"
                className="nav-btn"
                onClick={() => {
                  setLoading(true)
                  setAnimPlaying(true)
                  setResetKey((k) => k + 1)
                }}
              >
                Reload
              </button>
            </>
          )}
        </footer>
      </aside>
    </div>
  )
}
