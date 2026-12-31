import { Award, Check, Footprints, Gem, Play, Trophy, X } from 'lucide-react';
import { useState } from 'react';
import {
  ACHIEVEMENTS,
  AchievementCategory,
  AchievementId,
  AchievementStats,
  countClaimableAchievements,
  getAchievementCurrentValue,
  isAchievementComplete,
} from '../game/achievements';
import { GoldCoinIcon } from './Icons';

interface AchievementsModalProps {
  totalCoins: number;
  stats: AchievementStats;
  claimedAchievements: AchievementId[];
  onClose: () => void;
  onClaim: (id: AchievementId) => void;
  onClaimAll: () => void;
}

const CATEGORY_TABS: { id: 'all' | AchievementCategory; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'distance', label: 'Distance' },
  { id: 'gems', label: 'Gems' },
  { id: 'coins', label: 'Coins' },
  { id: 'runs', label: 'Runs' },
];

export function AchievementsModal({
  totalCoins,
  stats,
  claimedAchievements,
  onClose,
  onClaim,
  onClaimAll,
}: AchievementsModalProps) {
  const [filter, setFilter] = useState<'all' | AchievementCategory>('all');
  const claimedSet = new Set<AchievementId>(claimedAchievements);
  const claimableCount = countClaimableAchievements(stats, claimedAchievements);

  const visible =
    filter === 'all'
      ? ACHIEVEMENTS
      : ACHIEVEMENTS.filter((a) => a.category === filter);

  const categoryIcon = (category: AchievementCategory) => {
    switch (category) {
      case 'distance':
        return <Footprints className="h-4 w-4 text-sky-300" />;
      case 'gems':
        return <Gem className="h-4 w-4 text-purple-300" />;
      case 'coins':
        return <GoldCoinIcon className="h-4 w-4" />;
      case 'runs':
        return <Play className="h-4 w-4 text-emerald-300" />;
    }
  };

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center p-3 sm:p-5"
      style={{ backgroundColor: 'rgba(10, 15, 26, 0.78)' }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="achievements-modal-title"
        className="flex max-h-[88vh] w-full max-w-[820px] flex-col gap-3.5 overflow-hidden rounded-2xl border-2 border-[#0f172a] bg-[#131d2e] p-4 text-white shadow-[0_14px_0_rgba(10,15,26,0.9)] sm:p-6"
      >
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2
              id="achievements-modal-title"
              className="font-display flex items-center gap-2 text-2xl font-extrabold text-amber-300"
            >
              <Trophy className="h-6 w-6 text-amber-400" />
              <span>Achievements</span>
            </h2>
            <p className="text-xs font-semibold text-slate-300">
              {claimedAchievements.length}/{ACHIEVEMENTS.length} claimed · Complete milestones to earn extra coins
            </p>
          </div>

          <div className="flex items-center gap-2">
            {claimableCount >= 2 && (
              <button
                type="button"
                onClick={onClaimAll}
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border-2 border-[#0f172a] bg-emerald-400 px-3 py-1 text-xs font-extrabold text-[#0f172a] shadow-[0_3px_0_#0f172a] hover:-translate-y-0.5 active:translate-y-0.5"
              >
                <Award className="h-4 w-4" />
                <span>Claim All ({claimableCount})</span>
              </button>
            )}
            <div className="inline-flex items-center gap-1.5 rounded-lg border border-amber-400/40 bg-[#0d1522] px-3 py-1.5 text-xs font-extrabold">
              <GoldCoinIcon className="h-4 w-4" />
              <span className="font-mono-num text-white">{totalCoins.toLocaleString()}</span>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close achievements"
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/20 bg-slate-800 text-white hover:bg-slate-700"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Lifetime Stats Strip */}
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          <div className="rounded-xl border border-white/10 bg-[#0d1522] px-3 py-2">
            <div className="text-[10px] font-bold uppercase tracking-wider text-sky-300">
              Total Distance
            </div>
            <div className="font-mono-num text-base font-extrabold text-white">
              {Math.floor(stats.totalDistance).toLocaleString()}m
            </div>
          </div>
          <div className="rounded-xl border border-white/10 bg-[#0d1522] px-3 py-2">
            <div className="text-[10px] font-bold uppercase tracking-wider text-purple-300">
              Gems Collected
            </div>
            <div className="font-mono-num text-base font-extrabold text-white">
              {Math.floor(stats.totalGemsCollected).toLocaleString()}
            </div>
          </div>
          <div className="rounded-xl border border-white/10 bg-[#0d1522] px-3 py-2">
            <div className="text-[10px] font-bold uppercase tracking-wider text-amber-300">
              Coins Picked Up
            </div>
            <div className="font-mono-num text-base font-extrabold text-white">
              {Math.floor(stats.totalGoldCollected).toLocaleString()}
            </div>
          </div>
          <div className="rounded-xl border border-white/10 bg-[#0d1522] px-3 py-2">
            <div className="text-[10px] font-bold uppercase tracking-wider text-emerald-300">
              Runs Finished
            </div>
            <div className="font-mono-num text-base font-extrabold text-white">
              {Math.floor(stats.totalRuns).toLocaleString()}
            </div>
          </div>
        </div>

        {/* Filter Tabs */}
        <div className="flex flex-wrap gap-1.5 rounded-xl border border-white/10 bg-[#0d1522] p-1">
          {CATEGORY_TABS.map((t) => {
            const active = filter === t.id;
            return (
              <button
                key={t.id}
                type="button"
                aria-pressed={active}
                onClick={() => setFilter(t.id)}
                className={`min-h-[34px] flex-1 whitespace-nowrap rounded-lg px-2.5 text-xs font-extrabold transition-colors ${
                  active
                    ? 'bg-amber-400 text-[#0f172a]'
                    : 'text-slate-300 hover:bg-white/5'
                }`}
              >
                {t.label}
              </button>
            );
          })}
        </div>

        {/* Achievements List */}
        <div className="grid grid-cols-1 gap-2.5 overflow-y-auto pr-1 sm:grid-cols-2">
          {visible.map((spec) => {
            const current = getAchievementCurrentValue(spec, stats);
            const complete = isAchievementComplete(spec, stats);
            const claimed = claimedSet.has(spec.id);
            const pct = Math.min(100, Math.round((current / spec.target) * 100));

            return (
              <div
                key={spec.id}
                style={{
                  borderColor: claimed
                    ? 'rgba(52, 211, 153, 0.5)'
                    : complete
                      ? '#facc15'
                      : 'rgba(255, 255, 255, 0.14)',
                }}
                className="flex flex-col justify-between gap-2.5 rounded-xl border-2 bg-[#0d1522] p-3.5"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-start gap-2.5">
                    <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-white/15 bg-slate-900">
                      {categoryIcon(spec.category)}
                    </div>
                    <div>
                      <div className="font-display text-sm font-extrabold text-white">
                        {spec.title}
                      </div>
                      <div className="text-[11px] font-semibold text-slate-300">
                        {spec.description}
                      </div>
                    </div>
                  </div>
                  <div className="inline-flex shrink-0 items-center gap-1 rounded-md border border-amber-400/35 bg-amber-500/15 px-2 py-0.5 text-[11px] font-extrabold text-amber-200">
                    <GoldCoinIcon className="h-3.5 w-3.5" />
                    <span className="font-mono-num">+{spec.rewardCoins.toLocaleString()}</span>
                  </div>
                </div>

                <div>
                  <div className="mb-1 flex items-center justify-between text-[10.5px] font-bold text-slate-300">
                    <span className="font-mono-num">
                      {Math.min(current, spec.target).toLocaleString()} / {spec.target.toLocaleString()} {spec.unit}
                    </span>
                    <span className={complete ? 'text-amber-300' : 'text-slate-400'}>
                      {pct}%
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-white/10">
                    <div
                      className="h-full rounded-full transition-all"
                      style={{
                        width: `${pct}%`,
                        backgroundColor: claimed ? '#34d399' : complete ? '#facc15' : '#38bdf8',
                      }}
                    />
                  </div>
                </div>

                {claimed ? (
                  <div className="flex min-h-[34px] items-center justify-center gap-1.5 rounded-lg border border-emerald-400/40 bg-emerald-500/15 text-xs font-extrabold text-emerald-300">
                    <Check className="h-4 w-4" />
                    <span>Claimed</span>
                  </div>
                ) : complete ? (
                  <button
                    type="button"
                    onClick={() => onClaim(spec.id)}
                    className="flex min-h-[36px] w-full items-center justify-center gap-1.5 rounded-lg border-2 border-[#0f172a] bg-amber-400 text-xs font-extrabold text-[#0f172a] shadow-[0_3px_0_#0f172a] transition-transform hover:-translate-y-0.5 active:translate-y-0.5"
                  >
                    <GoldCoinIcon className="h-4 w-4" />
                    <span>Claim +{spec.rewardCoins.toLocaleString()} Coins</span>
                  </button>
                ) : (
                  <div className="flex min-h-[32px] items-center justify-center rounded-lg border border-white/10 bg-slate-900/70 text-[11px] font-bold text-slate-400">
                    Keep playing to unlock
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
