import { Sparkles, Trophy } from 'lucide-react';
import { CharacterId, CHARACTERS, MapId, MAPS } from '../game/characters';
import { getSkin, SkinId } from '../game/skins';
import { CloudSaveControl, CloudUserView } from './CloudSaveControl';
import { AbilityIcon, FrendRunLogo, GoldCoinIcon, LockIcon } from './Icons';

interface TitleScreenProps {
  selectedId: CharacterId;
  selectedMap: MapId;
  bestScore: number;
  totalCoins: number;
  unlockedIds: CharacterId[];
  selectedSkin: SkinId;
  unlockedSkinsCount: number;
  claimableAchievementsCount: number;
  cloudUser: CloudUserView | null;
  cloudStatus: 'idle' | 'syncing' | 'saved' | 'error';
  cloudMessage: string;
  onSignIn: () => void;
  onSignOut: () => void;
  onExportBackup: () => void;
  onImportBackup: (jsonText: string) => void;
  onSelect: (id: CharacterId) => void;
  onUnlock: (id: CharacterId) => void;
  onSelectMap: (id: MapId) => void;
  onOpenSkins: () => void;
  onOpenAchievements: () => void;
  onStart: () => void;
}

export function TitleScreen({
  selectedId,
  selectedMap,
  bestScore,
  totalCoins,
  unlockedIds,
  selectedSkin,
  unlockedSkinsCount,
  claimableAchievementsCount,
  cloudUser,
  cloudStatus,
  cloudMessage,
  onSignIn,
  onSignOut,
  onExportBackup,
  onImportBackup,
  onSelect,
  onUnlock,
  onSelectMap,
  onOpenSkins,
  onOpenAchievements,
  onStart,
}: TitleScreenProps) {
  const active = CHARACTERS.find((c) => c.id === selectedId) ?? CHARACTERS[0];
  const activeSkin = getSkin(selectedSkin);
  const unlockedSet = new Set(unlockedIds);
  const isActiveUnlocked = unlockedSet.has(active.id);
  const canAffordActive = !isActiveUnlocked && totalCoins >= active.priceCoins;
  const coinsNeeded = Math.max(0, active.priceCoins - totalCoins);

  return (
    <div className="pointer-events-none fixed inset-0 z-20 flex flex-col justify-between p-3 sm:p-5">
      {/* Top row: Logo & Coins left, Account Save top-middle, Achievements & Skins right */}
      <div className="relative flex flex-wrap items-start justify-between gap-2.5">
        <div className="flex flex-col items-start gap-1.5">
          <FrendRunLogo />
          <div className="ml-1 flex flex-wrap items-center gap-1.5">
            {bestScore > 0 && (
              <div
                className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-[11px] font-semibold text-amber-200"
                style={{ backgroundColor: 'rgba(15, 23, 42, 0.78)' }}
              >
                <span>Best</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono-num text-white">{bestScore.toLocaleString()}</span>
              </div>
            )}
            <div
              className="inline-flex items-center gap-1.5 rounded-lg border border-amber-400/35 px-2.5 py-1 text-[11px] font-extrabold text-amber-200"
              style={{ backgroundColor: 'rgba(15, 23, 42, 0.84)' }}
              data-testid="coin-bank"
            >
              <GoldCoinIcon className="h-4 w-4 shrink-0" />
              <span className="font-mono-num text-white">{totalCoins.toLocaleString()}</span>
              <span className="text-[10px] font-bold text-amber-200/90">Coins</span>
            </div>
          </div>
        </div>

        <div className="z-30 sm:absolute sm:left-1/2 sm:top-0 sm:-translate-x-1/2">
          <CloudSaveControl
            align="center"
            user={cloudUser}
            status={cloudStatus}
            message={cloudMessage}
            onSignIn={onSignIn}
            onSignOut={onSignOut}
            onExportBackup={onExportBackup}
            onImportBackup={onImportBackup}
          />
        </div>

        {/* Top-right compact shop & achievements buttons so the bottom stays tiny and player stays visible */}
        <div className="pointer-events-auto flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            data-open-achievements="true"
            onClick={onOpenAchievements}
            style={{ backgroundColor: 'rgba(15, 23, 42, 0.9)' }}
            className="relative inline-flex min-h-[36px] items-center gap-1.5 rounded-xl border-2 border-amber-400/70 px-3 py-1 text-xs font-extrabold text-amber-200 shadow-[0_3px_0_rgba(15,23,42,0.8)] transition-transform hover:-translate-y-0.5 active:translate-y-0.5"
          >
            <Trophy className="h-3.5 w-3.5 text-amber-400" />
            <span>Achievements</span>
            {claimableAchievementsCount > 0 && (
              <span className="rounded-md bg-emerald-400 px-1.5 py-0.5 text-[10px] font-black text-[#0f172a]">
                {claimableAchievementsCount}
              </span>
            )}
          </button>

          <button
            type="button"
            data-open-skins="true"
            onClick={onOpenSkins}
            style={{ backgroundColor: 'rgba(88, 28, 135, 0.92)' }}
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl border-2 border-purple-300/70 px-3 py-1 text-xs font-extrabold text-white shadow-[0_3px_0_rgba(15,23,42,0.8)] transition-transform hover:-translate-y-0.5 active:translate-y-0.5"
          >
            <Sparkles className="h-3.5 w-3.5 text-amber-300" />
            <span>Skins</span>
            <span className="rounded bg-black/30 px-1.5 py-0.5 text-[10px] text-amber-200">
              {selectedSkin === 'default' ? `${unlockedSkinsCount}` : activeSkin.name}
            </span>
          </button>
        </div>
      </div>

      {/* Slim Bottom Dock: keeps the entire center 3D character head-to-toe unobstructed */}
      <div className="pointer-events-auto flex w-full flex-col gap-1.5">
        {/* Compact single-row map selector + active character hint */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div
            className="flex flex-wrap items-center gap-1 rounded-xl border border-white/20 p-1"
            style={{ backgroundColor: 'rgba(15, 23, 42, 0.88)' }}
            role="group"
            aria-label="Select map"
          >
            <span className="px-1.5 text-[10px] font-extrabold uppercase tracking-wider text-slate-300">
              Map
            </span>
            {MAPS.map((m) => {
              const isSelected = m.id === selectedMap;
              return (
                <button
                  key={m.id}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => onSelectMap(m.id)}
                  style={{
                    backgroundColor: isSelected ? m.accentHex : 'rgba(255,255,255,0.06)',
                    color: isSelected ? '#0f172a' : '#f1f5f9',
                  }}
                  className="min-h-[28px] whitespace-nowrap rounded-lg px-2.5 py-0.5 text-[11px] font-extrabold transition-colors hover:brightness-110 focus-visible:outline-2 focus-visible:outline-amber-300"
                >
                  {m.name}
                </button>
              );
            })}
          </div>

          <span
            className="rounded-lg px-2.5 py-1 text-[11px] font-semibold text-amber-100"
            style={{ backgroundColor: 'rgba(15, 23, 42, 0.8)' }}
          >
            {active.name}: {active.shortHint}
          </span>
        </div>

        {/* Ultra-compact single-row scrollable character strip (~48px tall instead of 148px!) */}
        <div
          className="flex w-full gap-1.5 overflow-x-auto pb-1 pr-1"
          aria-label="Choose character"
        >
          {CHARACTERS.map((char) => {
            const isSelected = char.id === selectedId;
            const isUnlocked = unlockedSet.has(char.id);
            const isOg = char.id === 'pappu_og';
            const isChuha = char.id === 'musa';
            return (
              <button
                key={char.id}
                type="button"
                onClick={() => onSelect(char.id)}
                aria-pressed={isSelected}
                style={{
                  borderColor: isSelected
                    ? char.accentHex
                    : isOg
                      ? 'rgba(250, 204, 21, 0.72)'
                      : isChuha
                        ? 'rgba(34, 197, 94, 0.72)'
                        : 'rgba(255,255,255,0.18)',
                  backgroundColor: isSelected
                    ? 'rgba(15, 23, 42, 0.96)'
                    : isOg
                      ? 'rgba(127, 29, 29, 0.86)'
                      : isChuha
                        ? 'rgba(20, 83, 45, 0.86)'
                        : isUnlocked
                          ? 'rgba(15, 23, 42, 0.78)'
                          : 'rgba(15, 23, 42, 0.65)',
                }}
                className="flex min-h-[42px] w-[104px] shrink-0 flex-col items-start justify-between rounded-xl border-2 px-2 py-1 text-left transition-transform duration-150 hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-amber-300"
              >
                <div className="flex w-full items-center justify-between gap-1">
                  <span className="font-display truncate text-[11px] font-extrabold leading-tight text-white">
                    {char.name}
                  </span>
                  <span style={{ color: char.accentHex }} className="shrink-0">
                    <AbilityIcon abilityId={char.abilityId} className="h-3 w-3" />
                  </span>
                </div>

                <div className="flex w-full items-center justify-between text-[9.5px] font-extrabold leading-none">
                  {isUnlocked ? (
                    <span className="text-emerald-300">
                      {char.priceCoins === 0 ? 'Free' : 'Owned'}
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-0.5 text-amber-300">
                      <LockIcon className="h-2.5 w-2.5 shrink-0" />
                      <span className="font-mono-num">{char.priceCoins.toLocaleString()}</span>
                    </span>
                  )}
                </div>
              </button>
            );
          })}
        </div>

        {/* Primary Play / Unlock Action + concise controls hint */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          {isActiveUnlocked ? (
            <button
              type="button"
              data-start="true"
              onClick={onStart}
              className="font-display inline-flex min-h-[42px] items-center justify-center rounded-xl border-2 border-[#0f172a] bg-[#facc15] px-7 py-1.5 text-base font-extrabold tracking-wide text-[#0f172a] shadow-[0_4px_0_#0f172a] transition-transform duration-150 hover:-translate-y-0.5 active:translate-y-0.5 active:shadow-[0_2px_0_#0f172a] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:px-8"
            >
              Play as {active.name}
            </button>
          ) : (
            <button
              type="button"
              data-unlock="true"
              disabled={!canAffordActive}
              onClick={() => onUnlock(active.id)}
              className={`font-display inline-flex min-h-[42px] items-center justify-center gap-2 rounded-xl border-2 border-[#0f172a] px-6 py-1.5 text-sm font-extrabold tracking-wide shadow-[0_4px_0_#0f172a] sm:text-base ${
                canAffordActive
                  ? 'bg-emerald-400 text-[#0f172a] transition-transform duration-150 hover:-translate-y-0.5 active:translate-y-0.5'
                  : 'cursor-not-allowed bg-slate-700/95 text-slate-300'
              }`}
            >
              <GoldCoinIcon className="h-4 w-4 shrink-0" />
              <span>
                {canAffordActive
                  ? `Unlock ${active.name} · ${active.priceCoins.toLocaleString()}`
                  : `Need ${coinsNeeded.toLocaleString()} more coins`}
              </span>
            </button>
          )}

          <p
            className="rounded-lg px-2.5 py-1 text-[10.5px] font-semibold tracking-wide text-amber-50 sm:whitespace-nowrap sm:text-[11px]"
            style={{ backgroundColor: 'rgba(15, 23, 42, 0.78)' }}
          >
            <span className="hidden sm:inline">A/D Move · W/Space Jump · S Roll · Double-tap Ability · P Pause</span>
            <span className="sm:hidden">Swipe Move / Jump / Roll · Double-tap Ability</span>
          </p>
        </div>
      </div>
    </div>
  );
}
