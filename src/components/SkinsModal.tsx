import { Check, Lock, Package, Sparkles, X } from 'lucide-react';
import { useState } from 'react';
import {
  BUNDLES,
  BundleId,
  SKINS,
  SkinId,
  getSkin,
} from '../game/skins';
import { GoldCoinIcon } from './Icons';

interface SkinsModalProps {
  totalCoins: number;
  bestScore: number;
  unlockedSkins: SkinId[];
  unlockedBundles: BundleId[];
  selectedSkin: SkinId;
  onClose: () => void;
  onSelectSkin: (id: SkinId) => void;
  onBuySkin: (id: SkinId) => void;
  onBuyBundle: (id: BundleId) => void;
}

export function SkinsModal({
  totalCoins,
  bestScore,
  unlockedSkins,
  unlockedBundles,
  selectedSkin,
  onClose,
  onSelectSkin,
  onBuySkin,
  onBuyBundle,
}: SkinsModalProps) {
  const [tab, setTab] = useState<'bundles' | 'skins'>('bundles');
  const skinSet = new Set(unlockedSkins);
  const bundleSet = new Set(unlockedBundles);

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center p-3 sm:p-5"
      style={{ backgroundColor: 'rgba(10, 15, 26, 0.78)' }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="skins-modal-title"
        className="flex max-h-[88vh] w-full max-w-[860px] flex-col gap-4 overflow-hidden rounded-2xl border-2 border-[#0f172a] bg-[#131d2e] p-4 text-white shadow-[0_14px_0_rgba(10,15,26,0.9)] sm:p-6"
      >
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2
              id="skins-modal-title"
              className="font-display flex items-center gap-2 text-2xl font-extrabold text-amber-300"
            >
              <Sparkles className="h-6 w-6 text-purple-300" />
              <span>Skins &amp; Bundles</span>
            </h2>
            <p className="text-xs font-semibold text-slate-300">
              Buy skins &amp; bundles with coins, or unlock Special (10K) &amp; Gold (25K) free!
            </p>
          </div>

          <div className="flex items-center gap-2">
            <div className="inline-flex items-center gap-1.5 rounded-lg border border-amber-400/40 bg-[#0d1522] px-3 py-1.5 text-xs font-extrabold">
              <GoldCoinIcon className="h-4 w-4" />
              <span className="font-mono-num text-white">{totalCoins.toLocaleString()}</span>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close skins shop"
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/20 bg-slate-800 text-white hover:bg-slate-700"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Tabs */}
        <div className="grid grid-cols-2 gap-2 rounded-xl border border-white/10 bg-[#0d1522] p-1">
          <button
            type="button"
            aria-pressed={tab === 'bundles'}
            onClick={() => setTab('bundles')}
            className={`flex min-h-[40px] items-center justify-center gap-1.5 rounded-lg text-sm font-extrabold transition-colors ${
              tab === 'bundles'
                ? 'bg-purple-600 text-white'
                : 'text-slate-300 hover:bg-white/5'
            }`}
          >
            <Package className="h-4 w-4" />
            <span>Bundles ({unlockedBundles.length}/{BUNDLES.length})</span>
          </button>
          <button
            type="button"
            aria-pressed={tab === 'skins'}
            onClick={() => setTab('skins')}
            className={`flex min-h-[40px] items-center justify-center gap-1.5 rounded-lg text-sm font-extrabold transition-colors ${
              tab === 'skins'
                ? 'bg-amber-400 text-[#0f172a]'
                : 'text-slate-300 hover:bg-white/5'
            }`}
          >
            <Sparkles className="h-4 w-4" />
            <span>Skins ({unlockedSkins.length}/{SKINS.length})</span>
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="overflow-y-auto pr-1">
          {tab === 'bundles' ? (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {BUNDLES.map((b) => {
                const owned = bundleSet.has(b.id);
                const isMilestone = b.unlockScore !== undefined;
                const canAfford = !isMilestone && !owned && totalCoins >= b.priceCoins;
                const pct = isMilestone
                  ? Math.min(100, Math.round((bestScore / (b.unlockScore ?? 1)) * 100))
                  : 0;
                const firstSkin = b.skinIds[0];

                return (
                  <div
                    key={b.id}
                    style={{ borderColor: owned ? '#34d399' : b.accentHex }}
                    className="flex flex-col justify-between gap-3 rounded-xl border-2 bg-[#0d1522] p-4"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="font-display text-lg font-extrabold text-white">
                            {b.name}
                          </div>
                          <div className="text-xs font-semibold text-slate-300">
                            {b.description}
                          </div>
                        </div>
                        <span
                          style={{
                            backgroundColor: owned ? '#10b981' : b.accentHex,
                            color: '#0f172a',
                          }}
                          className="shrink-0 rounded-md px-2 py-0.5 text-[10px] font-extrabold uppercase"
                        >
                          {owned ? 'Owned' : b.badgeText}
                        </span>
                      </div>

                      {/* Included skin swatches */}
                      <div className="mt-3 flex flex-wrap gap-2">
                        {b.skinIds.map((sid) => {
                          const s = getSkin(sid);
                          return (
                            <div
                              key={sid}
                              className="flex items-center gap-1.5 rounded-lg border border-white/10 bg-slate-900/80 px-2 py-1"
                            >
                              <span
                                className="h-4 w-4 rounded-sm border border-white/25"
                                style={{
                                  background: `linear-gradient(135deg, ${s.jacketHex} 0%, ${s.accentHex} 55%, ${s.secondaryHex} 100%)`,
                                }}
                              />
                              <span className="text-[11px] font-bold text-slate-100">
                                {s.name}
                              </span>
                            </div>
                          );
                        })}
                      </div>

                      {/* Milestone progress bar */}
                      {isMilestone && !owned && (
                        <div className="mt-3">
                          <div className="mb-1 flex items-center justify-between text-[11px] font-bold text-slate-300">
                            <span>Best Score Progress</span>
                            <span className="font-mono-num text-amber-200">
                              {bestScore.toLocaleString()} / {b.unlockScore?.toLocaleString()}
                            </span>
                          </div>
                          <div className="h-2 w-full overflow-hidden rounded-full bg-white/15">
                            <div
                              className="h-full rounded-full transition-all"
                              style={{ width: `${pct}%`, backgroundColor: b.accentHex }}
                            />
                          </div>
                        </div>
                      )}
                    </div>

                    {owned ? (
                      <button
                        type="button"
                        onClick={() => {
                          onSelectSkin(firstSkin);
                          setTab('skins');
                        }}
                        className="flex min-h-[40px] w-full items-center justify-center gap-1.5 rounded-lg border border-emerald-400/50 bg-emerald-500/20 text-sm font-extrabold text-emerald-200 hover:bg-emerald-500/30"
                      >
                        <Check className="h-4 w-4" />
                        <span>{selectedSkin === firstSkin ? 'Equipped' : 'Equip Skin'}</span>
                      </button>
                    ) : isMilestone ? (
                      <div className="flex min-h-[40px] w-full items-center justify-center gap-1.5 rounded-lg border border-white/15 bg-slate-800/80 text-xs font-extrabold text-slate-200">
                        <Lock className="h-3.5 w-3.5 text-amber-300" />
                        <span>Reach {b.unlockScore?.toLocaleString()} score to unlock FREE</span>
                      </div>
                    ) : (
                      <button
                        type="button"
                        disabled={!canAfford}
                        onClick={() => onBuyBundle(b.id)}
                        className={`flex min-h-[42px] w-full items-center justify-center gap-1.5 rounded-lg border-2 border-[#0f172a] text-sm font-extrabold transition-transform ${
                          canAfford
                            ? 'bg-emerald-400 text-[#0f172a] hover:-translate-y-0.5 active:translate-y-0.5'
                            : 'cursor-not-allowed bg-slate-700/90 text-slate-300'
                        }`}
                      >
                        <GoldCoinIcon className="h-4 w-4" />
                        <span>
                          {canAfford
                            ? `Buy Bundle · ${b.priceCoins.toLocaleString()}`
                            : `Need ${(b.priceCoins - totalCoins).toLocaleString()} more coins`}
                        </span>
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-5">
              {SKINS.map((s) => {
                const owned = skinSet.has(s.id);
                const equipped = selectedSkin === s.id;
                const canAfford = !owned && s.priceCoins > 0 && totalCoins >= s.priceCoins;

                return (
                  <div
                    key={s.id}
                    style={{
                      borderColor: equipped
                        ? '#facc15'
                        : owned
                          ? 'rgba(52,211,153,0.45)'
                          : 'rgba(255,255,255,0.14)',
                    }}
                    className="flex flex-col justify-between gap-2 rounded-xl border-2 bg-[#0d1522] p-2.5"
                  >
                    <div>
                      {/* Mini jersey / outfit swatch */}
                      <div
                        className="mb-2 h-12 w-full rounded-lg border border-white/20"
                        style={{
                          background: `linear-gradient(135deg, ${s.jacketHex} 0%, ${s.jacketHex} 45%, ${s.accentHex} 75%, ${s.secondaryHex} 100%)`,
                        }}
                      />
                      <div className="font-display truncate text-sm font-extrabold text-white">
                        {s.name}
                      </div>
                      <div className="text-[10px] font-bold text-slate-400">
                        {owned ? (equipped ? 'Active Skin' : 'Owned') : s.sourceLabel}
                      </div>
                    </div>

                    {owned ? (
                      <button
                        type="button"
                        onClick={() => onSelectSkin(s.id)}
                        className={`min-h-[34px] w-full rounded-lg text-xs font-extrabold ${
                          equipped
                            ? 'bg-amber-400 text-[#0f172a]'
                            : 'bg-slate-800 text-white hover:bg-slate-700'
                        }`}
                      >
                        {equipped ? 'Equipped' : 'Equip'}
                      </button>
                    ) : s.priceCoins > 0 ? (
                      <button
                        type="button"
                        disabled={!canAfford}
                        onClick={() => onBuySkin(s.id)}
                        className={`flex min-h-[34px] w-full items-center justify-center gap-1 rounded-lg text-xs font-extrabold ${
                          canAfford
                            ? 'bg-purple-500 text-white hover:bg-purple-400'
                            : 'cursor-not-allowed bg-slate-800 text-slate-400'
                        }`}
                      >
                        <GoldCoinIcon className="h-3.5 w-3.5" />
                        <span>{s.priceCoins}</span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setTab('bundles')}
                        className="flex min-h-[34px] w-full items-center justify-center gap-1 rounded-lg border border-white/15 bg-slate-800/80 text-[11px] font-bold text-amber-200 hover:bg-slate-700"
                      >
                        <Lock className="h-3 w-3" />
                        <span>{s.unlockScore ? `${s.unlockScore / 1000}K Free` : 'Bundle'}</span>
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
