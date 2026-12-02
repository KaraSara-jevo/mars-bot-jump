import { useCallback, useEffect, useRef, useState } from 'react'
import GameCanvas from './components/GameCanvas.jsx'
import GameOverOverlay from './components/GameOverOverlay.jsx'
import StartOverlay from './components/StartOverlay.jsx'
import TopHud from './components/TopHud.jsx'
import { GAME_STATES } from './game/constants.js'

const initialUi = {
  state: GAME_STATES.MENU,
  score: 0,
  best: 0,
  powers: { shield: 0, doubleJump: 0, float: 0, highJump: 0 },
  doubleJumpReady: false,
  soundEnabled: true,
}

function App() {
  const [ui, setUi] = useState(initialUi)
  const [isPortraitPhone, setIsPortraitPhone] = useState(false)
  const [rotateHintDismissed, setRotateHintDismissed] = useState(false)
  const engineRef = useRef(null)
  const onUiChange = useCallback((nextUi) => setUi(nextUi), [])
  const onEngineReady = useCallback((engine) => {
    engineRef.current = engine
  }, [])

  useEffect(() => {
    const portraitPhone = window.matchMedia('(orientation: portrait) and (max-width: 900px)')
    const updateOrientation = () => setIsPortraitPhone(portraitPhone.matches)
    updateOrientation()
    portraitPhone.addEventListener('change', updateOrientation)
    window.addEventListener('resize', updateOrientation)
    window.addEventListener('orientationchange', updateOrientation)

    return () => {
      portraitPhone.removeEventListener('change', updateOrientation)
      window.removeEventListener('resize', updateOrientation)
      window.removeEventListener('orientationchange', updateOrientation)
    }
  }, [])

  return (
    <main className="page-shell min-h-svh px-4 pb-8 pt-5 sm:px-8 sm:pt-8">
      <div className="mx-auto w-full max-w-[1120px]">
        <div className="page-kicker mb-5 flex items-center justify-between px-1">
          <div className="flex items-center gap-2 text-[10px] font-extrabold tracking-[0.2em] text-[#876b5b]">
            <span className="planet-dot h-2 w-2 rounded-full" />
            MARS EXPEDITION
          </div>
          <div className="text-[10px] font-bold tracking-[0.1em] text-[#ab9582]">SOLO FIELD TEST · V.01</div>
        </div>

        {isPortraitPhone && !rotateHintDismissed && (
          <aside className="rotate-hint mb-3 flex items-center gap-3 rounded-2xl px-3 py-2.5" role="status">
            <svg viewBox="0 0 32 32" className="h-7 w-7 shrink-0" fill="none" aria-hidden="true">
              <rect x="7.5" y="4.5" width="12" height="21" rx="2.5" stroke="currentColor" strokeWidth="2" />
              <path d="M22 10a8 8 0 0 1 4.5 9.5M23 7l-.5 4 4-.5M10 21h7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <p className="min-w-0 flex-1 text-xs font-semibold leading-4">
              Rotate your phone to landscape for a wider view. You can keep playing in portrait.
            </p>
            <button
              type="button"
              className="rotate-hint-dismiss min-h-11 shrink-0 rounded-xl px-3 text-xs font-extrabold"
              onClick={() => setRotateHintDismissed(true)}
              aria-label="Dismiss landscape tip"
            >
              Got it
            </button>
          </aside>
        )}

        <section className="game-shell overflow-hidden rounded-[24px] sm:rounded-[30px]" aria-label="Mars Bot Jump game">
          <TopHud
            score={ui.score}
            best={ui.best}
            powers={ui.powers}
            doubleJumpReady={ui.doubleJumpReady}
            soundEnabled={ui.soundEnabled}
            onToggleSound={() => engineRef.current?.toggleSound()}
          />
          <div className="scene-wrap relative select-none overflow-hidden">
            <GameCanvas onUiChange={onUiChange} onEngineReady={onEngineReady} />
            {ui.state === GAME_STATES.MENU && <StartOverlay onStart={() => engineRef.current?.start()} />}
            {ui.state === GAME_STATES.GAME_OVER && (
              <GameOverOverlay score={ui.score} best={ui.best} onRestart={() => engineRef.current?.start()} />
            )}
          </div>
        </section>

        <footer className="page-footer mt-4 flex flex-wrap items-center justify-between gap-x-5 gap-y-2 px-1 text-[10px] font-bold tracking-[0.11em] text-[#a18a77]">
          <span>KEEP YOUR LITTLE BOT IN ONE PIECE</span>
          <span className="hidden sm:inline">BUILT FOR THE OPEN MARTIAN ROAD</span>
          <span>NO MAP. NO BRAKES. JUST HOPS.</span>
        </footer>
      </div>
    </main>
  )
}

export default App
