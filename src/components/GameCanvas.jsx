import { useEffect, useRef } from 'react'
import { GameEngine } from '../game/GameEngine.js'

export default function GameCanvas({ onUiChange, onEngineReady }) {
  const canvasRef = useRef(null)
  const engineRef = useRef(null)

  useEffect(() => {
    const engine = new GameEngine(canvasRef.current, onUiChange)
    engineRef.current = engine
    onEngineReady(engine)
    engine.mount()

    return () => {
      engine.destroy()
      engineRef.current = null
      onEngineReady(null)
    }
  }, [onEngineReady, onUiChange])

  function handlePointerDown(event) {
    if (!event.isPrimary || (event.pointerType === 'mouse' && event.button !== 0)) return
    event.preventDefault()
    engineRef.current?.jumpStart()
    event.currentTarget.setPointerCapture(event.pointerId)
  }

  function handlePointerUp() {
    engineRef.current?.jumpEnd()
  }

  return (
    <canvas
      ref={canvasRef}
      className="game-canvas absolute inset-0 h-full w-full select-none touch-none"
      aria-label="Mars Bot Jump game. Avoid flying debris and collect energy cores."
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      onLostPointerCapture={handlePointerUp}
      onContextMenu={(event) => event.preventDefault()}
    />
  )
}
