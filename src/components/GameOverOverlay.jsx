export default function GameOverOverlay({ score, best, onRestart }) {
  const newBest = score > 0 && score >= best
  function handlePointerDown(event) {
    if (!event.isPrimary || (event.pointerType === 'mouse' && event.button !== 0)) return
    onRestart()
  }

  function handleClick(event) {
    if (event.detail === 0) onRestart()
  }

  return (
    <div className="game-overlay game-over-overlay absolute inset-0 z-10 grid select-none place-items-center px-4 py-5 sm:px-5 sm:py-8">
      <div className="game-over-card animate-rise w-full max-w-[390px] rounded-[26px] px-5 py-5 text-center sm:px-9 sm:py-8">
        <div className="game-over-icon mx-auto mb-3 grid h-11 w-11 place-items-center rounded-2xl bg-[#f7dfc1] text-2xl sm:mb-4 sm:h-12 sm:w-12" aria-hidden="true">☄</div>
        <p className="text-[10px] font-extrabold tracking-[0.2em] text-[#a96c54]">MISSION PAUSED</p>
        <h2 className="mt-2 text-3xl font-black tracking-[-0.055em] text-[#392722]">Dust yourself off.</h2>
        <p className="game-over-description mt-2 text-sm font-medium text-[#896d5d]">Mars has plenty more miles in it.</p>
        <div className="game-over-summary my-4 grid grid-cols-2 divide-x divide-[#ead9c5] rounded-2xl bg-[#fff9ee] py-3 sm:my-6 sm:py-4">
          <div>
            <p className="text-[9px] font-extrabold tracking-[0.16em] text-[#ad8d78]">DISTANCE</p>
            <p className="mt-1 font-mono text-2xl font-bold text-[#3b2c26]">{score}<span className="ml-1 text-xs">m</span></p>
          </div>
          <div>
            <p className="text-[9px] font-extrabold tracking-[0.16em] text-[#ad8d78]">{newBest ? 'NEW PERSONAL BEST' : 'BEST DISTANCE'}</p>
            <p className="mt-1 font-mono text-2xl font-bold text-[#ac644b]">{best}<span className="ml-1 text-xs">m</span></p>
          </div>
        </div>
        <button
          type="button"
          className="primary-button min-h-11 w-full touch-manipulation rounded-full px-6 py-3.5 text-sm font-extrabold text-[#fff8e9] transition hover:-translate-y-0.5"
          onPointerDown={handlePointerDown}
          onClick={handleClick}
        >
          Run it back <span className="ml-2">↗</span>
        </button>
        <p className="game-over-key mt-4 text-[10px] font-bold tracking-[0.1em] text-[#a18773]">PRESS SPACE TO RESTART</p>
      </div>
    </div>
  )
}
