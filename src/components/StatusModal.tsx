import { getCharacter, MapId, MAPS } from '../game/characters';
import { HudSnapshot } from '../game/engine';
import { GoldCoinIcon } from './Icons';

interface StatusModalProps {
  hud: HudSnapshot;
  onResume: () => void;
  onRestart: () => void;
  onTitle: () => void;
  onSelectMap: (id: MapId) => void;
}

export function StatusModal({ hud, onResume, onRestart, onTitle, onSelectMap }: StatusModalProps) {
  const char = getCharacter(hud.characterId);
  const isPause = hud.phase === 'paused';

  return (
    <div
      className="fixed inset-0 z-30 flex items-center justify-center p-4"
      style={{ backgroundColor: 'rgba(10, 15, 26, 0.68)' }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-heading"
        className="flex w-full max-w-[400px] flex-col gap-5 rounded-2xl border-2 border-[#0f172a] bg-[#131d2e] p-6 text-white shadow-[0_14px_0_rgba(10,15,26,0.85)]"
      >
        <div className="text-center">
          <h2 id="modal-heading" className="font-display text-3xl font-extrabold tracking-tight text-amber-300">
            {isPause ? 'Paused' : 'Run Over'}
          </h2>
          <p className="mt-1 text-sm font-medium text-slate-300">
            {isPause
              ? `${char.name} · ${char.abilityName}`
              : hud.crashReason || 'Great run on the tracks'}
          </p>
        </div>

        <div className="grid grid-cols-3 gap-2.5 text-center">
          <div className="rounded-xl border border-white/10 bg-[#0d1522] p-3">
            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
              Score
            </div>
            <div className="font-mono-num mt-1 text-xl font-bold text-white">
              {hud.score.toLocaleString()}
            </div>
          </div>

          <div className="rounded-xl border border-white/10 bg-[#0d1522] p-3">
            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
              Best
            </div>
            <div className="font-mono-num mt-1 text-xl font-bold text-amber-300">
              {hud.bestScore.toLocaleString()}
            </div>
          </div>

          <div className="rounded-xl border border-white/10 bg-[#0d1522] p-3">
            <div className="flex items-center justify-center gap-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
              <GoldCoinIcon className="h-3.5 w-3.5" />
              <span>Run</span>
            </div>
            <div className="font-mono-num mt-1 text-xl font-bold text-amber-200">
              +{hud.goldCoins}
            </div>
          </div>
        </div>

        {isPause && (
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/10 bg-[#0d1522] p-2">
            <span className="pl-1.5 text-xs font-bold uppercase tracking-wider text-slate-300">
              Map
            </span>
            <div className="flex flex-wrap items-center gap-1">
              {MAPS.map((m) => {
                const isSelected = m.id === hud.mapId;
                return (
                  <button
                    key={m.id}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => onSelectMap(m.id)}
                    style={{
                      backgroundColor: isSelected ? m.accentHex : 'rgba(255,255,255,0.08)',
                      color: isSelected ? '#0f172a' : '#e2e8f0',
                    }}
                    className="rounded-lg px-2.5 py-1 text-xs font-extrabold transition-colors hover:brightness-110"
                  >
                    {m.name}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        <div className="flex flex-wrap justify-center gap-3 text-xs font-semibold text-slate-300">
          <span>Bank · {hud.totalCoins.toLocaleString()} coins</span>
          <span aria-hidden="true">·</span>
          <span>Distance · {hud.distance}m</span>
          {hud.smashedCount > 0 && (
            <>
              <span aria-hidden="true">·</span>
              <span>Smashed · {hud.smashedCount}</span>
            </>
          )}
          {hud.magmaWallsBroken > 0 && (
            <>
              <span aria-hidden="true">·</span>
              <span>Magma Cooled · {hud.magmaWallsBroken}</span>
            </>
          )}
          {hud.iceWallsBroken > 0 && (
            <>
              <span aria-hidden="true">·</span>
              <span>Ice Broken · {hud.iceWallsBroken}</span>
            </>
          )}
        </div>

        <div className="flex flex-col gap-2.5">
          {isPause ? (
            <button
              type="button"
              onClick={onResume}
              className="font-display min-h-[48px] w-full rounded-xl border-2 border-[#0f172a] bg-[#facc15] px-5 py-2.5 text-lg font-extrabold text-[#0f172a] shadow-[0_4px_0_#0f172a] transition-transform hover:-translate-y-0.5 active:translate-y-0.5"
            >
              Resume
            </button>
          ) : (
            <button
              type="button"
              data-start="true"
              onClick={onRestart}
              className="font-display min-h-[48px] w-full rounded-xl border-2 border-[#0f172a] bg-[#facc15] px-5 py-2.5 text-lg font-extrabold text-[#0f172a] shadow-[0_4px_0_#0f172a] transition-transform hover:-translate-y-0.5 active:translate-y-0.5"
            >
              Try Again
            </button>
          )}

          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={onRestart}
              className="min-h-[44px] rounded-xl border border-white/20 bg-slate-800 px-4 py-2 text-sm font-bold text-white transition-colors hover:bg-slate-700"
            >
              Restart
            </button>
            <button
              type="button"
              onClick={onTitle}
              className="min-h-[44px] rounded-xl border border-white/20 bg-slate-800 px-4 py-2 text-sm font-bold text-white transition-colors hover:bg-slate-700"
            >
              Characters
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
