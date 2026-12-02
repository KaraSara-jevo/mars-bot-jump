import { POWER_DURATIONS } from '../game/constants.js'

const POWER_BADGES = [
  {
    type: 'shield',
    label: 'SHIELD',
    icon: '✦',
    container: 'power-meter',
    labelColor: 'text-[#488b81]',
    track: 'bg-[#b8d8cc]',
    fill: 'bg-[#53bba9]',
  },
  {
    type: 'doubleJump',
    label: 'DOUBLE',
    icon: '⚡',
    container: 'double-jump-meter',
    labelColor: 'text-[#a76436]',
    track: 'bg-[#f0cfad]',
    fill: 'bg-[#ee9b56]',
  },
  {
    type: 'float',
    label: 'FLOAT',
    icon: '◉',
    container: 'float-meter',
    labelColor: 'text-[#397d94]',
    track: 'bg-[#b8dce7]',
    fill: 'bg-[#63b8d1]',
  },
  {
    type: 'highJump',
    label: 'HIGH JUMP',
    icon: '↑',
    container: 'high-jump-meter',
    labelColor: 'text-[#987326]',
    track: 'bg-[#eadcb1]',
    fill: 'bg-[#d6aa42]',
  },
]

function SoundIcon({ enabled }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className="h-[18px] w-[18px]">
      <path d="M4 10v4h4l5 4V6l-5 4H4Z" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
      {enabled ? (
        <>
          <path d="M16 9a4 4 0 0 1 0 6M18.5 6.5a7.5 7.5 0 0 1 0 11" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
        </>
      ) : (
        <path d="m17 9 5 6m0-6-5 6" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
      )}
    </svg>
  )
}

export default function TopHud({
  score,
  best,
  powers = {},
  doubleJumpReady,
  soundEnabled,
  onToggleSound,
}) {
  const activePowers = POWER_BADGES.filter(({ type }) => powers[type] > 0)

  return (
    <header className="hud-bar flex flex-wrap items-center justify-between gap-x-3 gap-y-2 px-3 py-2.5 sm:px-6 sm:py-4">
      <div className="flex min-w-0 items-center gap-3">
        <div className="brand-mark grid h-10 w-10 shrink-0 place-items-center rounded-[14px]" aria-hidden="true">
          <svg viewBox="0 0 32 32" className="h-7 w-7">
            <path d="m8 13 2-5h12l2 5v10H8V13Z" fill="#eed8b4" stroke="#584942" strokeWidth="1.5" />
            <path d="M10 15h12v6H10z" fill="#98a49a" />
            <circle cx="18" cy="12" r="3" fill="#60d6c6" stroke="#584942" strokeWidth="1.5" />
            <path d="m11 24-1 3m11-3 2 3" stroke="#584942" strokeWidth="2" strokeLinecap="round" />
          </svg>
        </div>
        <div className="min-w-0">
          <p className="truncate text-[13px] font-extrabold tracking-[0.11em] text-[#302520] sm:text-[15px]">MARS BOT JUMP</p>
          <p className="hidden text-[10px] font-semibold tracking-[0.17em] text-[#9a7461] sm:block">FIELD LOG 07 · ARCADIA PLANITIA</p>
        </div>
      </div>

      <div className="flex items-center gap-2 sm:gap-6">
        <div className="hidden items-center gap-2 sm:flex">
          <span className="hud-dot h-2 w-2 rounded-full" />
          <span className="text-[10px] font-bold tracking-[0.12em] text-[#927466]">LIVE RUN</span>
        </div>
        <div className="text-right">
          <p className="text-[9px] font-bold tracking-[0.14em] text-[#a18373]">DISTANCE</p>
          <p className="font-mono text-base font-bold leading-tight text-[#3a2925] sm:text-xl">{String(score).padStart(4, '0')}<span className="ml-1 text-[10px] font-semibold text-[#9c7764]">M</span></p>
        </div>
        <div className="text-right">
          <p className="text-[9px] font-bold tracking-[0.1em] text-[#a18373] sm:tracking-[0.14em]"><span className="sm:hidden">BEST</span><span className="hidden sm:inline">PERSONAL BEST</span></p>
          <p className="font-mono text-base font-bold leading-tight text-[#876450] sm:text-xl">{String(best).padStart(4, '0')}<span className="ml-1 text-[10px] font-semibold">M</span></p>
        </div>

        <button
          type="button"
          className="icon-button grid h-11 w-11 shrink-0 place-items-center rounded-xl transition hover:-translate-y-0.5"
          onClick={onToggleSound}
          aria-label={soundEnabled ? 'Mute sound' : 'Enable sound'}
          title={soundEnabled ? 'Mute sound' : 'Enable sound'}
        >
          <SoundIcon enabled={soundEnabled} />
        </button>
      </div>

      {activePowers.length > 0 && (
        <div className="order-3 flex w-full flex-wrap justify-end gap-2 sm:order-none sm:w-auto sm:max-w-[56%]">
          {activePowers.map((power) => {
            const remaining = powers[power.type]
            const percent = Math.max(0, Math.min(100, (remaining / POWER_DURATIONS[power.type]) * 100))
            return (
              <div
                key={power.type}
                className={`${power.container} flex min-w-[108px] flex-1 items-center gap-2 rounded-xl px-2.5 py-2 sm:flex-none`}
                aria-label={`${power.label} active for ${Math.ceil(remaining)} seconds`}
              >
                <span className={`text-[15px] ${power.labelColor}`} aria-hidden="true">{power.icon}</span>
                <div className="min-w-0 flex-1">
                  <div className={`flex justify-between text-[9px] font-extrabold tracking-wide ${power.labelColor}`}>
                    <span>{power.label}</span><span>{Math.ceil(remaining)}s</span>
                  </div>
                  <div className="mt-1 flex items-center gap-1">
                    <div className={`h-1 min-w-0 flex-1 overflow-hidden rounded-full ${power.track}`}>
                      <div className={`h-full rounded-full transition-[width] duration-100 ${power.fill}`} style={{ width: `${percent}%` }} />
                    </div>
                    {power.type === 'doubleJump' && (
                      <span className="text-[8px] font-bold text-[#a76436]">{doubleJumpReady ? 'READY' : 'USED'}</span>
                    )}
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </header>
  )
}
