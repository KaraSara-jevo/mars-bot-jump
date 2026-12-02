export default function StartOverlay({ onStart }) {
  function handlePointerDown(event) {
    if (!event.isPrimary || (event.pointerType === 'mouse' && event.button !== 0)) return
    onStart()
  }

  function handleClick(event) {
    if (event.detail === 0) onStart()
  }

  return (
    <div className="game-overlay absolute inset-0 z-10 flex select-none items-center px-5 py-6 sm:px-12 sm:py-8">
      <div className="max-w-[460px] animate-rise">
        <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/35 bg-[#fff4df]/45 px-3 py-1.5 text-[10px] font-extrabold tracking-[0.16em] text-[#724d3e] backdrop-blur-sm">
          <span className="h-1.5 w-1.5 rounded-full bg-[#d97750]" />
          THE LONG WAY HOME
        </div>
        <h1 className="max-w-[400px] text-[clamp(2.6rem,7vw,5.25rem)] font-black leading-[0.91] tracking-[-0.075em] text-[#392722]">
          A little bot.<br />
          <span className="text-[#b65e44]">A big</span> red planet.
        </h1>
        <p className="start-description mt-5 max-w-[330px] text-sm font-medium leading-6 text-[#684a3e] sm:text-[15px]">
          Hop over the scrap, scoop up energy cores, and see how far your tiny explorer can roam.
        </p>
        <button
          type="button"
          className="primary-button mt-5 inline-flex min-h-11 touch-manipulation items-center gap-3 rounded-full px-6 py-3.5 text-sm font-extrabold text-[#fff8e9] transition hover:-translate-y-0.5 sm:mt-7"
          onPointerDown={handlePointerDown}
          onClick={handleClick}
        >
          <span>Start exploring</span>
          <span className="button-arrow grid h-6 w-6 place-items-center rounded-full text-sm">→</span>
        </button>
        <div className="start-controls mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-[10px] font-bold tracking-[0.09em] text-[#805d4e] sm:mt-5">
          <span className="flex items-center gap-1.5"><kbd>SPACE</kbd> or <kbd>↑</kbd> jump</span>
          <span className="hidden h-3 w-px bg-[#8b6757]/35 sm:block" />
          <span>HOLD TO JUMP HIGHER</span>
        </div>
      </div>
      <div className="absolute bottom-5 right-5 hidden items-center gap-2 rounded-full bg-[#654d41]/15 px-3 py-2 text-[10px] font-bold tracking-[0.1em] text-[#754e40] backdrop-blur-sm sm:flex">
        <span className="text-sm">✦</span> ENERGY CORES = 5 SEC SHIELD
      </div>
    </div>
  )
}
