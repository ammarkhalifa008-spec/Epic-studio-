export type SkinId =
  | 'default'
  | 'purple_skin'
  | 'cyber_mint'
  | 'toxic_lime'
  | 'rose_quartz'
  | 'arctic_wolf'
  | 'volcanic_ash'
  | 'midnight_gold'
  | 'shadow_neon'
  | 'crimson_blaze'
  | 'ocean_frost'
  | 'emerald_vip'
  | 'galaxy_void'
  | 'sunset_flare'
  | 'hyper_magenta'
  | 'electric_cyan'
  | 'solar_volt'
  | 'dragon_jade'
  | 'phoenix_ember'
  | 'void_prism'
  | 'special_diamond'
  | 'gold_champion';

export type BundleId =
  | 'shadow_bundle'
  | 'royal_bundle'
  | 'neon_street_bundle'
  | 'mythic_bundle'
  | 'special_bundle'
  | 'gold_bundle';

export const SPECIAL_BUNDLE_SCORE = 10_000;
export const GOLD_BUNDLE_SCORE = 25_000;

export interface SkinSpec {
  id: SkinId;
  name: string;
  sourceLabel: string;
  priceCoins: number; // > 0 if sold individually; 0 if free/bundle/milestone
  bundleId?: BundleId;
  unlockScore?: number;
  jacketHex: string;
  jacketNum: number;
  accentHex: string;
  accentNum: number;
  secondaryHex: string;
  secondaryNum: number;
  pantsHex: string;
  pantsNum: number;
  shoeHex: string;
  shoeNum: number;
  metalness: number;
  roughness: number;
  emissiveIntensity: number;
}

export interface BundleSpec {
  id: BundleId;
  name: string;
  description: string;
  priceCoins: number; // > 0 = paid bundle, 0 = milestone free bundle
  unlockScore?: number;
  badgeText: string;
  accentHex: string;
  skinIds: SkinId[];
}

export const SKINS: SkinSpec[] = [
  {
    id: 'default',
    name: 'Classic',
    sourceLabel: 'Default',
    priceCoins: 0,
    jacketHex: '#0d9488',
    jacketNum: 0x0d9488,
    accentHex: '#14b8a6',
    accentNum: 0x14b8a6,
    secondaryHex: '#fde047',
    secondaryNum: 0xfde047,
    pantsHex: '#1f2937',
    pantsNum: 0x1f2937,
    shoeHex: '#f8fafc',
    shoeNum: 0xf8fafc,
    metalness: 0.14,
    roughness: 0.56,
    emissiveIntensity: 0.12,
  },
  {
    id: 'purple_skin',
    name: 'Purple Skin',
    sourceLabel: '800 Coins',
    priceCoins: 800,
    jacketHex: '#7e22ce',
    jacketNum: 0x7e22ce,
    accentHex: '#c084fc',
    accentNum: 0xc084fc,
    secondaryHex: '#f3e8ff',
    secondaryNum: 0xf3e8ff,
    pantsHex: '#2e1065',
    pantsNum: 0x2e1065,
    shoeHex: '#a855f7',
    shoeNum: 0xa855f7,
    metalness: 0.35,
    roughness: 0.36,
    emissiveIntensity: 0.45,
  },
  {
    id: 'cyber_mint',
    name: 'Cyber Mint',
    sourceLabel: '600 Coins',
    priceCoins: 600,
    jacketHex: '#0f766e',
    jacketNum: 0x0f766e,
    accentHex: '#2dd4bf',
    accentNum: 0x2dd4bf,
    secondaryHex: '#ccfbf1',
    secondaryNum: 0xccfbf1,
    pantsHex: '#134e4a',
    pantsNum: 0x134e4a,
    shoeHex: '#5eead4',
    shoeNum: 0x5eead4,
    metalness: 0.42,
    roughness: 0.28,
    emissiveIntensity: 0.5,
  },
  {
    id: 'toxic_lime',
    name: 'Toxic Lime',
    sourceLabel: '900 Coins',
    priceCoins: 900,
    jacketHex: '#1a2e05',
    jacketNum: 0x1a2e05,
    accentHex: '#84cc16',
    accentNum: 0x84cc16,
    secondaryHex: '#d9f99d',
    secondaryNum: 0xd9f99d,
    pantsHex: '#0a0a0a',
    pantsNum: 0x0a0a0a,
    shoeHex: '#a3e635',
    shoeNum: 0xa3e635,
    metalness: 0.38,
    roughness: 0.3,
    emissiveIntensity: 0.62,
  },
  {
    id: 'rose_quartz',
    name: 'Rose Quartz',
    sourceLabel: '1,100 Coins',
    priceCoins: 1100,
    jacketHex: '#be185d',
    jacketNum: 0xbe185d,
    accentHex: '#f472b6',
    accentNum: 0xf472b6,
    secondaryHex: '#fce7f3',
    secondaryNum: 0xfce7f3,
    pantsHex: '#500724',
    pantsNum: 0x500724,
    shoeHex: '#fbcfe8',
    shoeNum: 0xfbcfe8,
    metalness: 0.58,
    roughness: 0.22,
    emissiveIntensity: 0.46,
  },
  {
    id: 'arctic_wolf',
    name: 'Arctic Wolf',
    sourceLabel: '1,200 Coins',
    priceCoins: 1200,
    jacketHex: '#e2e8f0',
    jacketNum: 0xe2e8f0,
    accentHex: '#38bdf8',
    accentNum: 0x38bdf8,
    secondaryHex: '#ffffff',
    secondaryNum: 0xffffff,
    pantsHex: '#334155',
    pantsNum: 0x334155,
    shoeHex: '#7dd3fc',
    shoeNum: 0x7dd3fc,
    metalness: 0.44,
    roughness: 0.24,
    emissiveIntensity: 0.35,
  },
  {
    id: 'volcanic_ash',
    name: 'Volcanic Ash',
    sourceLabel: '1,500 Coins',
    priceCoins: 1500,
    jacketHex: '#1c1917',
    jacketNum: 0x1c1917,
    accentHex: '#ea580c',
    accentNum: 0xea580c,
    secondaryHex: '#fde047',
    secondaryNum: 0xfde047,
    pantsHex: '#0c0a09',
    pantsNum: 0x0c0a09,
    shoeHex: '#f97316',
    shoeNum: 0xf97316,
    metalness: 0.5,
    roughness: 0.32,
    emissiveIntensity: 0.72,
  },
  {
    id: 'midnight_gold',
    name: 'Midnight Gold',
    sourceLabel: '2,200 Coins',
    priceCoins: 2200,
    jacketHex: '#0f172a',
    jacketNum: 0x0f172a,
    accentHex: '#facc15',
    accentNum: 0xfacc15,
    secondaryHex: '#fef9c3',
    secondaryNum: 0xfef9c3,
    pantsHex: '#020617',
    pantsNum: 0x020617,
    shoeHex: '#eab308',
    shoeNum: 0xeab308,
    metalness: 0.78,
    roughness: 0.18,
    emissiveIntensity: 0.54,
  },
  {
    id: 'shadow_neon',
    name: 'Shadow Neon',
    sourceLabel: 'Shadow Bundle',
    priceCoins: 0,
    bundleId: 'shadow_bundle',
    jacketHex: '#0f172a',
    jacketNum: 0x0f172a,
    accentHex: '#ec4899',
    accentNum: 0xec4899,
    secondaryHex: '#22d3ee',
    secondaryNum: 0x22d3ee,
    pantsHex: '#020617',
    pantsNum: 0x020617,
    shoeHex: '#f472b6',
    shoeNum: 0xf472b6,
    metalness: 0.48,
    roughness: 0.3,
    emissiveIntensity: 0.6,
  },
  {
    id: 'crimson_blaze',
    name: 'Crimson Blaze',
    sourceLabel: 'Shadow Bundle',
    priceCoins: 0,
    bundleId: 'shadow_bundle',
    jacketHex: '#991b1b',
    jacketNum: 0x991b1b,
    accentHex: '#f97316',
    accentNum: 0xf97316,
    secondaryHex: '#fde047',
    secondaryNum: 0xfde047,
    pantsHex: '#1c1917',
    pantsNum: 0x1c1917,
    shoeHex: '#ef4444',
    shoeNum: 0xef4444,
    metalness: 0.32,
    roughness: 0.38,
    emissiveIntensity: 0.5,
  },
  {
    id: 'ocean_frost',
    name: 'Ocean Frost',
    sourceLabel: 'Shadow Bundle',
    priceCoins: 0,
    bundleId: 'shadow_bundle',
    jacketHex: '#0369a1',
    jacketNum: 0x0369a1,
    accentHex: '#38bdf8',
    accentNum: 0x38bdf8,
    secondaryHex: '#e0f2fe',
    secondaryNum: 0xe0f2fe,
    pantsHex: '#0c4a6e',
    pantsNum: 0x0c4a6e,
    shoeHex: '#bae6fd',
    shoeNum: 0xbae6fd,
    metalness: 0.4,
    roughness: 0.28,
    emissiveIntensity: 0.48,
  },
  {
    id: 'emerald_vip',
    name: 'Emerald VIP',
    sourceLabel: 'Royal Bundle',
    priceCoins: 0,
    bundleId: 'royal_bundle',
    jacketHex: '#047857',
    jacketNum: 0x047857,
    accentHex: '#4ade80',
    accentNum: 0x4ade80,
    secondaryHex: '#facc15',
    secondaryNum: 0xfacc15,
    pantsHex: '#064e3b',
    pantsNum: 0x064e3b,
    shoeHex: '#fde047',
    shoeNum: 0xfde047,
    metalness: 0.52,
    roughness: 0.26,
    emissiveIntensity: 0.48,
  },
  {
    id: 'galaxy_void',
    name: 'Galaxy Void',
    sourceLabel: 'Royal Bundle',
    priceCoins: 0,
    bundleId: 'royal_bundle',
    jacketHex: '#312e81',
    jacketNum: 0x312e81,
    accentHex: '#a855f7',
    accentNum: 0xa855f7,
    secondaryHex: '#fde047',
    secondaryNum: 0xfde047,
    pantsHex: '#1e1b4b',
    pantsNum: 0x1e1b4b,
    shoeHex: '#38bdf8',
    shoeNum: 0x38bdf8,
    metalness: 0.62,
    roughness: 0.24,
    emissiveIntensity: 0.62,
  },
  {
    id: 'sunset_flare',
    name: 'Sunset Flare',
    sourceLabel: 'Royal Bundle',
    priceCoins: 0,
    bundleId: 'royal_bundle',
    jacketHex: '#c2410c',
    jacketNum: 0xc2410c,
    accentHex: '#fb923c',
    accentNum: 0xfb923c,
    secondaryHex: '#fef08a',
    secondaryNum: 0xfef08a,
    pantsHex: '#451a03',
    pantsNum: 0x451a03,
    shoeHex: '#fbbf24',
    shoeNum: 0xfbbf24,
    metalness: 0.36,
    roughness: 0.34,
    emissiveIntensity: 0.48,
  },
  {
    id: 'hyper_magenta',
    name: 'Hyper Magenta',
    sourceLabel: 'Neon Street Bundle',
    priceCoins: 0,
    bundleId: 'neon_street_bundle',
    jacketHex: '#a21caf',
    jacketNum: 0xa21caf,
    accentHex: '#f0abfc',
    accentNum: 0xf0abfc,
    secondaryHex: '#22d3ee',
    secondaryNum: 0x22d3ee,
    pantsHex: '#4a044e',
    pantsNum: 0x4a044e,
    shoeHex: '#e879f9',
    shoeNum: 0xe879f9,
    metalness: 0.55,
    roughness: 0.24,
    emissiveIntensity: 0.68,
  },
  {
    id: 'electric_cyan',
    name: 'Electric Cyan',
    sourceLabel: 'Neon Street Bundle',
    priceCoins: 0,
    bundleId: 'neon_street_bundle',
    jacketHex: '#0e7490',
    jacketNum: 0x0e7490,
    accentHex: '#22d3ee',
    accentNum: 0x22d3ee,
    secondaryHex: '#facc15',
    secondaryNum: 0xfacc15,
    pantsHex: '#083344',
    pantsNum: 0x083344,
    shoeHex: '#67e8f9',
    shoeNum: 0x67e8f9,
    metalness: 0.56,
    roughness: 0.22,
    emissiveIntensity: 0.68,
  },
  {
    id: 'solar_volt',
    name: 'Solar Volt',
    sourceLabel: 'Neon Street Bundle',
    priceCoins: 0,
    bundleId: 'neon_street_bundle',
    jacketHex: '#ca8a04',
    jacketNum: 0xca8a04,
    accentHex: '#fef08a',
    accentNum: 0xfef08a,
    secondaryHex: '#f43f5e',
    secondaryNum: 0xf43f5e,
    pantsHex: '#18181b',
    pantsNum: 0x18181b,
    shoeHex: '#facc15',
    shoeNum: 0xfacc15,
    metalness: 0.52,
    roughness: 0.22,
    emissiveIntensity: 0.66,
  },
  {
    id: 'dragon_jade',
    name: 'Dragon Jade',
    sourceLabel: 'Mythic Bundle',
    priceCoins: 0,
    bundleId: 'mythic_bundle',
    jacketHex: '#065f46',
    jacketNum: 0x065f46,
    accentHex: '#34d399',
    accentNum: 0x34d399,
    secondaryHex: '#facc15',
    secondaryNum: 0xfacc15,
    pantsHex: '#022c22',
    pantsNum: 0x022c22,
    shoeHex: '#10b981',
    shoeNum: 0x10b981,
    metalness: 0.72,
    roughness: 0.18,
    emissiveIntensity: 0.64,
  },
  {
    id: 'phoenix_ember',
    name: 'Phoenix Ember',
    sourceLabel: 'Mythic Bundle',
    priceCoins: 0,
    bundleId: 'mythic_bundle',
    jacketHex: '#b91c1c',
    jacketNum: 0xb91c1c,
    accentHex: '#fbbf24',
    accentNum: 0xfbbf24,
    secondaryHex: '#ffffff',
    secondaryNum: 0xffffff,
    pantsHex: '#450a0a',
    pantsNum: 0x450a0a,
    shoeHex: '#f97316',
    shoeNum: 0xf97316,
    metalness: 0.7,
    roughness: 0.18,
    emissiveIntensity: 0.74,
  },
  {
    id: 'void_prism',
    name: 'Void Prism',
    sourceLabel: 'Mythic Bundle',
    priceCoins: 0,
    bundleId: 'mythic_bundle',
    jacketHex: '#1e1b4b',
    jacketNum: 0x1e1b4b,
    accentHex: '#c084fc',
    accentNum: 0xc084fc,
    secondaryHex: '#38bdf8',
    secondaryNum: 0x38bdf8,
    pantsHex: '#09090b',
    pantsNum: 0x09090b,
    shoeHex: '#e879f9',
    shoeNum: 0xe879f9,
    metalness: 0.84,
    roughness: 0.14,
    emissiveIntensity: 0.76,
  },
  {
    id: 'special_diamond',
    name: 'Special Diamond',
    sourceLabel: '10,000 Score Free',
    priceCoins: 0,
    bundleId: 'special_bundle',
    unlockScore: SPECIAL_BUNDLE_SCORE,
    jacketHex: '#06b6d4',
    jacketNum: 0x06b6d4,
    accentHex: '#e0f2fe',
    accentNum: 0xe0f2fe,
    secondaryHex: '#c084fc',
    secondaryNum: 0xc084fc,
    pantsHex: '#155e75',
    pantsNum: 0x155e75,
    shoeHex: '#f8fafc',
    shoeNum: 0xf8fafc,
    metalness: 0.78,
    roughness: 0.16,
    emissiveIntensity: 0.72,
  },
  {
    id: 'gold_champion',
    name: '24K Gold',
    sourceLabel: '25,000 Score Free',
    priceCoins: 0,
    bundleId: 'gold_bundle',
    unlockScore: GOLD_BUNDLE_SCORE,
    jacketHex: '#eab308',
    jacketNum: 0xeab308,
    accentHex: '#fef08a',
    accentNum: 0xfef08a,
    secondaryHex: '#ffffff',
    secondaryNum: 0xffffff,
    pantsHex: '#a16207',
    pantsNum: 0xa16207,
    shoeHex: '#facc15',
    shoeNum: 0xfacc15,
    metalness: 0.92,
    roughness: 0.15,
    emissiveIntensity: 0.68,
  },
];

export const BUNDLES: BundleSpec[] = [
  {
    id: 'shadow_bundle',
    name: 'Shadow Neon Bundle',
    description: '3 neon pro skins in one pack',
    priceCoins: 1500,
    badgeText: '3 Skins',
    accentHex: '#ec4899',
    skinIds: ['shadow_neon', 'crimson_blaze', 'ocean_frost'],
  },
  {
    id: 'royal_bundle',
    name: 'Royal Pro Bundle',
    description: '3 VIP metallic outfits',
    priceCoins: 3000,
    badgeText: 'VIP Pack',
    accentHex: '#10b981',
    skinIds: ['emerald_vip', 'galaxy_void', 'sunset_flare'],
  },
  {
    id: 'neon_street_bundle',
    name: 'Neon Street Bundle',
    description: '3 electric glowing street skins',
    priceCoins: 2400,
    badgeText: '3 Skins',
    accentHex: '#22d3ee',
    skinIds: ['hyper_magenta', 'electric_cyan', 'solar_volt'],
  },
  {
    id: 'mythic_bundle',
    name: 'Mythic Legends Bundle',
    description: '3 ultra-metallic mythic skins',
    priceCoins: 4500,
    badgeText: 'Mythic',
    accentHex: '#a855f7',
    skinIds: ['dragon_jade', 'phoenix_ember', 'void_prism'],
  },
  {
    id: 'special_bundle',
    name: 'Special Bundle',
    description: 'Free reward at 10,000 score',
    priceCoins: 0,
    unlockScore: SPECIAL_BUNDLE_SCORE,
    badgeText: '10K Free',
    accentHex: '#38bdf8',
    skinIds: ['special_diamond'],
  },
  {
    id: 'gold_bundle',
    name: 'Gold Bundle',
    description: 'Free reward at 25,000 score',
    priceCoins: 0,
    unlockScore: GOLD_BUNDLE_SCORE,
    badgeText: '25K Free',
    accentHex: '#facc15',
    skinIds: ['gold_champion'],
  },
];

export const ALLOWED_SKIN_IDS: SkinId[] = SKINS.map((s) => s.id);
export const ALLOWED_BUNDLE_IDS: BundleId[] = BUNDLES.map((b) => b.id);

export const SKIN_MAP: Record<SkinId, SkinSpec> = Object.fromEntries(
  SKINS.map((s) => [s.id, s])
) as Record<SkinId, SkinSpec>;

export const BUNDLE_MAP: Record<BundleId, BundleSpec> = Object.fromEntries(
  BUNDLES.map((b) => [b.id, b])
) as Record<BundleId, BundleSpec>;

export function getSkin(id: SkinId): SkinSpec {
  return SKIN_MAP[id] ?? SKINS[0];
}

export function getBundle(id: BundleId): BundleSpec {
  return BUNDLE_MAP[id] ?? BUNDLES[0];
}

export function canBuySkin(
  skinId: SkinId,
  unlockedSkins: Set<SkinId>,
  bankCoins: number
): boolean {
  if (unlockedSkins.has(skinId)) return false;
  const spec = getSkin(skinId);
  return spec.priceCoins > 0 && bankCoins >= spec.priceCoins;
}

export function canBuyBundle(
  bundleId: BundleId,
  unlockedBundles: Set<BundleId>,
  bankCoins: number
): boolean {
  if (unlockedBundles.has(bundleId)) return false;
  const spec = getBundle(bundleId);
  return spec.priceCoins > 0 && bankCoins >= spec.priceCoins;
}

export function checkMilestoneBundles(
  score: number,
  unlockedBundles: Set<BundleId>
): BundleId[] {
  const newlyUnlocked: BundleId[] = [];
  for (const bundle of BUNDLES) {
    if (
      bundle.unlockScore !== undefined &&
      score >= bundle.unlockScore &&
      !unlockedBundles.has(bundle.id)
    ) {
      newlyUnlocked.push(bundle.id);
    }
  }
  return newlyUnlocked;
}
