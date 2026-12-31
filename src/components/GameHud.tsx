import { Pause, RotateCcw, Volume2, VolumeX } from 'lucide-react';
import { CHARACTER_MAP, PURPLE_COINS_REQUIRED } from '../game/characters';
import { HudSnapshot } from '../game/engine';
import { MAX_FIRE_CHARGES, MAX_WATER_CHARGES, UMAR_MAX_ICE_WALLS, ZAKI_MAX_MAGMA_WALLS } from '../game/rules';
import { AbilityIcon, FireIcon, GoldCoinIcon, PurpleCoinIcon, WaterDropIcon } from './Icons';

interface GameHudProps {
  hud: HudSnapshot;
  onPause: () => void;
  onRestart: () => void;
  onMute: () => void;
  onMoveLeft: () => void;
  onMoveRight: () => void;
  onJump: () => void;
  onRoll: () => void;
}

export function GameHud({
  hud,
  onPause,
  onRestart,
  onMute,
  onMoveLeft,
  onMoveRight,
  onJump,
  onRoll,
}: GameHudProps) {
  const charSpec = CHARACTER_MAP[hud.characterId];
  const showAbilityReady = hud.abilityReady && hud.purpleCoins >= PURPLE_COINS_REQUIRED;

  return (
    <div className="pointer-events-none fixed inset-0 z-10 flex flex-col justify-between p-4 sm:p-5">
      {/* Top Row: Left Score Cluster · Right Utility Buttons */}
      <div className="flex items-start justify-between gap-4">
        <div
          className="flex items-center gap-4 rounded-xl border border-white/15 px-4 py-2.5"
          style={{ backgroundColor: 'rgba(15, 23, 42, 0.78)' }}
        >
          <div>
            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-300">
              Score
            </div>
            <div className="font-mono-num hud-text-shadow text-2xl font-bold leading-none text-white sm:text-3xl">
              {hud.score.toLocaleString()}
            </div>
          </div>

          <div className="h-8 w-px bg-white/15" aria-hidden="true" />

          <div>
            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-300">
              Distance
            </div>
            <div className="font-mono-num text-lg font-bold leading-tight text-amber-200">
              {hud.distance}m
            </div>
          </div>

          <div className="h-8 w-px bg-white/15" aria-hidden="true" />

          <div>
            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-300">
              Speed
            </div>
            <div className="font-mono-num text-lg font-bold leading-tight text-sky-300">
              {hud.speedKmh} <span className="text-[10px] font-semibold text-sky-200/80">km/h</span>
            </div>
          </div>

          <div className="h-8 w-px bg-white/15" aria-hidden="true" />

          <div className="flex items-center gap-1.5">
            <GoldCoinIcon className="h-6 w-6 shrink-0" />
            <div>
              <div className="text-[10px] font-bold uppercase tracking-wider text-amber-200/90">
                Coins
              </div>
              <div className="font-mono-num text-lg font-bold leading-tight text-amber-300">
                {hud.goldCoins}
              </div>
            </div>
          </div>
        </div>

        {/* Utility controls */}
        <div className="pointer-events-auto flex items-center gap-2">
          <button
            type="button"
            tabIndex={-1}
            onClick={(e) => {
              e.currentTarget.blur();
              onMute();
            }}
            aria-label={hud.muted ? 'Unmute audio' : 'Mute audio'}
            title={hud.muted ? 'Unmute [M]' : 'Mute [M]'}
            style={{ backgroundColor: 'rgba(15, 23, 42, 0.78)' }}
            className="flex h-10 w-10 items-center justify-center rounded-lg border border-white/20 text-white transition-colors hover:bg-slate-800 focus-visible:outline-2 focus-visible:outline-amber-300"
          >
            {hud.muted ? <VolumeX className="h-5 w-5" /> : <Volume2 className="h-5 w-5" />}
          </button>

          <button
            type="button"
            tabIndex={-1}
            onClick={(e) => {
              e.currentTarget.blur();
              onRestart();
            }}
            aria-label="Restart run"
            title="Restart [R]"
            style={{ backgroundColor: 'rgba(15, 23, 42, 0.78)' }}
            className="flex h-10 w-10 items-center justify-center rounded-lg border border-white/20 text-white transition-colors hover:bg-slate-800 focus-visible:outline-2 focus-visible:outline-amber-300"
          >
            <RotateCcw className="h-5 w-5" />
          </button>

          <button
            type="button"
            tabIndex={-1}
            onClick={(e) => {
              e.currentTarget.blur();
              onPause();
            }}
            aria-label="Pause game"
            title="Pause [P]"
            style={{ backgroundColor: 'rgba(15, 23, 42, 0.78)' }}
            className="flex h-10 w-10 items-center justify-center rounded-lg border border-white/20 text-white transition-colors hover:bg-slate-800 focus-visible:outline-2 focus-visible:outline-amber-300"
          >
            <Pause className="h-5 w-5" />
          </button>
        </div>
      </div>

      {/* Celebratory 10K Special Bundle / 25K Gold Bundle unlock banner */}
      {hud.bundleBannerVisible && (
        <div className="mx-auto mb-auto mt-3">
          <div
            className="rounded-xl border-2 border-amber-300 px-5 py-2.5 text-center shadow-[0_6px_0_rgba(15,23,42,0.9)]"
            style={{ backgroundColor: 'rgba(30, 18, 52, 0.96)' }}
          >
            <div className="font-display text-lg font-extrabold text-amber-300">
              {hud.bundleBannerTitle}
            </div>
            <div className="text-xs font-semibold text-sky-200">
              {hud.bundleBannerSub}
            </div>
          </div>
        </div>
      )}

      {/* Bottom Row: Elemental wall counters when active + Mobile touch controls */}
      <div className="flex items-end justify-between gap-3">
        <div className="flex flex-wrap items-end gap-2">
          {/* Only appears when all 3 purple gems are collected and ability is ready */}
          {showAbilityReady && (
            <div
              className="flex items-center gap-2.5 rounded-xl border-2 border-purple-300/90 px-3.5 py-2 shadow-[0_0_20px_rgba(168,85,247,0.55)]"
              style={{ backgroundColor: 'rgba(30, 14, 52, 0.92)' }}
            >
              <div className="flex items-center gap-0.5">
                {Array.from({ length: PURPLE_COINS_REQUIRED }).map((_, idx) => (
                  <PurpleCoinIcon key={idx} filled className="h-5 w-5" />
                ))}
              </div>
              <div className="h-6 w-px bg-purple-300/30" aria-hidden="true" />
              <div className="flex items-center gap-1.5 text-purple-100">
                <AbilityIcon abilityId={charSpec.abilityId} className="h-4 w-4 text-amber-300" />
                <div className="leading-tight">
                  <div className="text-[11px] font-extrabold uppercase tracking-wide text-amber-300">
                    Double-Tap!
                  </div>
                  <div className="text-[10px] font-bold text-purple-100">
                    {charSpec.abilityName} ({charSpec.durationSec}s)
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Water charge indicator — appears ONLY while Magma walls are active */}
          {hud.zakiActive && (
            <div
              className="flex flex-col gap-1.5 rounded-xl border border-sky-400/50 px-3 py-2.5"
              style={{ backgroundColor: 'rgba(12, 26, 40, 0.9)' }}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-[10px] font-bold uppercase tracking-wider text-sky-300">
                  Water
                </span>
                <span className="font-mono-num text-xs font-bold text-orange-200">
                  Wall {Math.min(ZAKI_MAX_MAGMA_WALLS, hud.zakiMagmaWallsSpawned)}/{ZAKI_MAX_MAGMA_WALLS}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1">
                  {Array.from({ length: MAX_WATER_CHARGES }).map((_, idx) => (
                    <WaterDropIcon key={idx} filled={idx < hud.waterCharges} className="h-6 w-6" />
                  ))}
                </div>
                <span className="font-mono-num text-xs font-bold text-sky-200">
                  {hud.waterCharges}/{MAX_WATER_CHARGES}
                </span>
              </div>
            </div>
          )}

          {/* Fire charge indicator — appears ONLY while Ice walls are active */}
          {hud.umarActive && (
            <div
              className="flex flex-col gap-1.5 rounded-xl border border-orange-400/50 px-3 py-2.5"
              style={{ backgroundColor: 'rgba(28, 18, 14, 0.88)' }}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-[10px] font-bold uppercase tracking-wider text-orange-300">
                  Fire
                </span>
                <span className="font-mono-num text-xs font-bold text-sky-200">
                  Wall {Math.min(UMAR_MAX_ICE_WALLS, hud.umarIceWallsSpawned)}/{UMAR_MAX_ICE_WALLS}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1">
                  {Array.from({ length: MAX_FIRE_CHARGES }).map((_, idx) => (
                    <FireIcon key={idx} filled={idx < hud.fireCharges} className="h-6 w-6" />
                  ))}
                </div>
                <span className="font-mono-num text-xs font-bold text-amber-200">
                  {hud.fireCharges}/{MAX_FIRE_CHARGES}
                </span>
              </div>
            </div>
          )}
        </div>

        {/* Mobile touch controls */}
        <div className="pointer-events-auto grid grid-cols-3 gap-1.5 sm:hidden">
          <div />
          <button
            type="button"
            onClick={onJump}
            aria-label="Jump"
            style={{ backgroundColor: 'rgba(15, 23, 42, 0.78)' }}
            className="flex h-11 w-11 items-center justify-center rounded-lg border border-white/25 text-lg font-bold text-white"
          >
            ▲
          </button>
          <div />
          <button
            type="button"
            onClick={onMoveLeft}
            aria-label="Move left"
            style={{ backgroundColor: 'rgba(15, 23, 42, 0.78)' }}
            className="flex h-11 w-11 items-center justify-center rounded-lg border border-white/25 text-lg font-bold text-white"
          >
            ◀
          </button>
          <button
            type="button"
            onClick={onRoll}
            aria-label="Roll"
            style={{ backgroundColor: 'rgba(15, 23, 42, 0.78)' }}
            className="flex h-11 w-11 items-center justify-center rounded-lg border border-white/25 text-lg font-bold text-white"
          >
            ▼
          </button>
          <button
            type="button"
            onClick={onMoveRight}
            aria-label="Move right"
            style={{ backgroundColor: 'rgba(15, 23, 42, 0.78)' }}
            className="flex h-11 w-11 items-center justify-center rounded-lg border border-white/25 text-lg font-bold text-white"
          >
            ▶
          </button>
        </div>
      </div>
    </div>
  );
}
