import { ALLOWED_ACHIEVEMENT_IDS, AchievementId } from './achievements';
import { CharacterId, CHARACTERS, FREE_CHARACTER_IDS, MapId } from './characters';
import {
  ALLOWED_BUNDLE_IDS,
  ALLOWED_SKIN_IDS,
  BundleId,
  GOLD_BUNDLE_SCORE,
  SPECIAL_BUNDLE_SCORE,
  SkinId,
  getBundle,
} from './skins';

export const SAVE_SCHEMA_VERSION = 3;
export const MAX_SAFE_VALUE = 1_000_000_000_000;

export const ALLOWED_CHARACTER_IDS = CHARACTERS.map((c) => c.id);
const ALLOWED_CHAR_SET = new Set<string>(ALLOWED_CHARACTER_IDS);
const ALLOWED_MAPS: readonly MapId[] = ['city', 'snow', 'rain', 'highway', 'jungle'];
const ALLOWED_MAP_SET = new Set<string>(ALLOWED_MAPS);
const ALLOWED_SKIN_SET = new Set<string>(ALLOWED_SKIN_IDS);
const ALLOWED_BUNDLE_SET = new Set<string>(ALLOWED_BUNDLE_IDS);
const ALLOWED_ACHIEVEMENT_SET = new Set<string>(ALLOWED_ACHIEVEMENT_IDS);

export const BEST_SCORE_KEY = 'frend_run_best_score_v1';
export const COINS_BANK_KEY = 'fun_run_coins_bank_v1';
export const UNLOCKED_CHARS_KEY = 'fun_run_unlocked_v1';
export const UNLOCKED_SKINS_KEY = 'fun_run_skins_v1';
export const UNLOCKED_BUNDLES_KEY = 'fun_run_bundles_v1';
export const SELECTED_SKIN_KEY = 'fun_run_selected_skin_v1';
export const SYNCED_UID_KEY = 'fun_run_synced_uid_v1';
export const SELECTED_CHAR_KEY = 'fun_run_selected_char_v1';
export const SELECTED_MAP_KEY = 'fun_run_selected_map_v1';
export const SAVE_SNAPSHOT_KEY = 'fun_run_save_snapshot_v1';

export interface PlayerProgressData {
  bestScore: number;
  totalCoins: number;
  unlockedIds: CharacterId[];
  unlockedSkins: SkinId[];
  unlockedBundles: BundleId[];
  selectedCharacter: CharacterId;
  selectedSkin: SkinId;
  selectedMap: MapId;
  totalDistance: number;
  totalGemsCollected: number;
  totalGoldCollected: number;
  totalRuns: number;
  claimedAchievements: AchievementId[];
  schemaVersion: number;
}

function clampInt(val: unknown, min: number, max: number): number {
  if (typeof val !== 'number' || !Number.isFinite(val)) return min;
  return Math.max(min, Math.min(max, Math.floor(val)));
}

export function sanitizeUnlockedIds(input: unknown): CharacterId[] {
  const merged = new Set<CharacterId>(FREE_CHARACTER_IDS);
  if (Array.isArray(input)) {
    for (const item of input) {
      if (typeof item === 'string' && ALLOWED_CHAR_SET.has(item)) {
        merged.add(item as CharacterId);
      }
    }
  }
  return ALLOWED_CHARACTER_IDS.filter((id) => merged.has(id));
}

export function sanitizeUnlockedBundles(input: unknown, bestScore = 0): BundleId[] {
  const merged = new Set<BundleId>();
  if (Array.isArray(input)) {
    for (const item of input) {
      if (typeof item === 'string' && ALLOWED_BUNDLE_SET.has(item)) {
        merged.add(item as BundleId);
      }
    }
  }
  if (bestScore >= SPECIAL_BUNDLE_SCORE) merged.add('special_bundle');
  if (bestScore >= GOLD_BUNDLE_SCORE) merged.add('gold_bundle');
  return ALLOWED_BUNDLE_IDS.filter((id) => merged.has(id));
}

export function sanitizeUnlockedSkins(
  input: unknown,
  unlockedBundles: BundleId[] = []
): SkinId[] {
  const merged = new Set<SkinId>(['default']);
  if (Array.isArray(input)) {
    for (const item of input) {
      if (typeof item === 'string' && ALLOWED_SKIN_SET.has(item)) {
        merged.add(item as SkinId);
      }
    }
  }
  for (const bid of unlockedBundles) {
    for (const sid of getBundle(bid).skinIds) {
      merged.add(sid);
    }
  }
  return ALLOWED_SKIN_IDS.filter((id) => merged.has(id));
}

export function sanitizeClaimedAchievements(input: unknown): AchievementId[] {
  const merged = new Set<AchievementId>();
  if (Array.isArray(input)) {
    for (const item of input) {
      if (typeof item === 'string' && ALLOWED_ACHIEVEMENT_SET.has(item)) {
        merged.add(item as AchievementId);
      }
    }
  }
  return ALLOWED_ACHIEVEMENT_IDS.filter((id) => merged.has(id));
}

export function sanitizeProgress(raw: Partial<PlayerProgressData>): PlayerProgressData {
  const bestScore = clampInt(raw.bestScore, 0, MAX_SAFE_VALUE);
  const unlockedIds = sanitizeUnlockedIds(raw.unlockedIds);
  const unlockedSet = new Set<CharacterId>(unlockedIds);

  const unlockedBundles = sanitizeUnlockedBundles(raw.unlockedBundles, bestScore);
  const unlockedSkins = sanitizeUnlockedSkins(raw.unlockedSkins, unlockedBundles);
  const skinSet = new Set<SkinId>(unlockedSkins);

  const selectedCharacter: CharacterId =
    typeof raw.selectedCharacter === 'string' &&
    ALLOWED_CHAR_SET.has(raw.selectedCharacter) &&
    unlockedSet.has(raw.selectedCharacter as CharacterId)
      ? (raw.selectedCharacter as CharacterId)
      : 'ammar';

  const selectedSkin: SkinId =
    typeof raw.selectedSkin === 'string' &&
    ALLOWED_SKIN_SET.has(raw.selectedSkin) &&
    skinSet.has(raw.selectedSkin as SkinId)
      ? (raw.selectedSkin as SkinId)
      : 'default';

  const selectedMap: MapId =
    typeof raw.selectedMap === 'string' && ALLOWED_MAP_SET.has(raw.selectedMap)
      ? (raw.selectedMap as MapId)
      : 'city';

  return {
    bestScore,
    totalCoins: clampInt(raw.totalCoins, 0, MAX_SAFE_VALUE),
    unlockedIds,
    unlockedSkins,
    unlockedBundles,
    selectedCharacter,
    selectedSkin,
    selectedMap,
    totalDistance: clampInt(raw.totalDistance, 0, MAX_SAFE_VALUE),
    totalGemsCollected: clampInt(raw.totalGemsCollected, 0, MAX_SAFE_VALUE),
    totalGoldCollected: clampInt(raw.totalGoldCollected, 0, MAX_SAFE_VALUE),
    totalRuns: clampInt(raw.totalRuns, 0, MAX_SAFE_VALUE),
    claimedAchievements: sanitizeClaimedAchievements(raw.claimedAchievements),
    schemaVersion: clampInt(raw.schemaVersion ?? SAVE_SCHEMA_VERSION, 1, 100),
  };
}

/**
 * Safely merges local guest/offline progress with a player's cloud save so
 * game updates NEVER erase coins, purchased characters, skins, bundles, or high scores.
 */
export function mergeProgress(
  localRaw: PlayerProgressData,
  cloudRaw: PlayerProgressData | null,
  isFirstLinkForDevice: boolean
): PlayerProgressData {
  const local = sanitizeProgress(localRaw);
  if (!cloudRaw) {
    return local;
  }
  const cloud = sanitizeProgress(cloudRaw);

  const unlockedIds = sanitizeUnlockedIds([...cloud.unlockedIds, ...local.unlockedIds]);
  const unlockedSet = new Set<CharacterId>(unlockedIds);

  const bestScore = Math.max(cloud.bestScore, local.bestScore);
  const unlockedBundles = sanitizeUnlockedBundles(
    [...cloud.unlockedBundles, ...local.unlockedBundles],
    bestScore
  );
  const unlockedSkins = sanitizeUnlockedSkins(
    [...cloud.unlockedSkins, ...local.unlockedSkins],
    unlockedBundles
  );
  const skinSet = new Set<SkinId>(unlockedSkins);

  let totalCoins: number;
  if (isFirstLinkForDevice) {
    totalCoins = clampInt(cloud.totalCoins + local.totalCoins, 0, MAX_SAFE_VALUE);
  } else if (
    unlockedIds.length > cloud.unlockedIds.length ||
    unlockedSkins.length > cloud.unlockedSkins.length ||
    unlockedBundles.length > cloud.unlockedBundles.length
  ) {
    // Local unlocked a character/skin/bundle while offline -> trust post-purchase balance
    totalCoins = local.totalCoins;
  } else {
    totalCoins = Math.max(cloud.totalCoins, local.totalCoins);
  }

  const selectedCharacter = unlockedSet.has(local.selectedCharacter)
    ? local.selectedCharacter
    : cloud.selectedCharacter;

  const selectedSkin = skinSet.has(local.selectedSkin)
    ? local.selectedSkin
    : cloud.selectedSkin;

  const claimedAchievements = sanitizeClaimedAchievements([
    ...cloud.claimedAchievements,
    ...local.claimedAchievements,
  ]);
  const totalDistance = isFirstLinkForDevice
    ? clampInt(cloud.totalDistance + local.totalDistance, 0, MAX_SAFE_VALUE)
    : Math.max(cloud.totalDistance, local.totalDistance);
  const totalGemsCollected = isFirstLinkForDevice
    ? clampInt(cloud.totalGemsCollected + local.totalGemsCollected, 0, MAX_SAFE_VALUE)
    : Math.max(cloud.totalGemsCollected, local.totalGemsCollected);
  const totalGoldCollected = isFirstLinkForDevice
    ? clampInt(cloud.totalGoldCollected + local.totalGoldCollected, 0, MAX_SAFE_VALUE)
    : Math.max(cloud.totalGoldCollected, local.totalGoldCollected);
  const totalRuns = isFirstLinkForDevice
    ? clampInt(cloud.totalRuns + local.totalRuns, 0, MAX_SAFE_VALUE)
    : Math.max(cloud.totalRuns, local.totalRuns);

  return sanitizeProgress({
    bestScore,
    totalCoins,
    unlockedIds,
    unlockedSkins,
    unlockedBundles,
    selectedCharacter,
    selectedSkin,
    selectedMap: local.selectedMap || cloud.selectedMap,
    totalDistance,
    totalGemsCollected,
    totalGoldCollected,
    totalRuns,
    claimedAchievements,
    schemaVersion: Math.max(cloud.schemaVersion, local.schemaVersion, SAVE_SCHEMA_VERSION),
  });
}

export function readLocalProgress(): { data: PlayerProgressData; syncedUid: string | null } {
  let bestScore = 0;
  let totalCoins = 0;
  let unlockedRaw: unknown = [];
  let unlockedSkinsRaw: unknown = [];
  let unlockedBundlesRaw: unknown = [];
  let selectedCharacter: unknown = 'ammar';
  let selectedSkin: unknown = 'default';
  let selectedMap: unknown = 'city';
  let totalDistance: unknown = 0;
  let totalGemsCollected: unknown = 0;
  let totalGoldCollected: unknown = 0;
  let totalRuns: unknown = 0;
  let claimedAchievementsRaw: unknown = [];
  let syncedUid: string | null = null;

  try {
    const snap = localStorage.getItem(SAVE_SNAPSHOT_KEY);
    if (snap) {
      const parsed = JSON.parse(snap) as Partial<PlayerProgressData>;
      bestScore = parsed.bestScore ?? 0;
      totalCoins = parsed.totalCoins ?? 0;
      unlockedRaw = parsed.unlockedIds ?? [];
      unlockedSkinsRaw = parsed.unlockedSkins ?? [];
      unlockedBundlesRaw = parsed.unlockedBundles ?? [];
      selectedCharacter = parsed.selectedCharacter ?? 'ammar';
      selectedSkin = parsed.selectedSkin ?? 'default';
      selectedMap = parsed.selectedMap ?? 'city';
      totalDistance = parsed.totalDistance ?? 0;
      totalGemsCollected = parsed.totalGemsCollected ?? 0;
      totalGoldCollected = parsed.totalGoldCollected ?? 0;
      totalRuns = parsed.totalRuns ?? 0;
      claimedAchievementsRaw = parsed.claimedAchievements ?? [];
    }

    const legacyBest = localStorage.getItem(BEST_SCORE_KEY);
    if (legacyBest) bestScore = Math.max(bestScore, parseInt(legacyBest, 10) || 0);

    const legacyCoins = localStorage.getItem(COINS_BANK_KEY);
    if (legacyCoins) totalCoins = Math.max(totalCoins, parseInt(legacyCoins, 10) || 0);

    const legacyUnlocked = localStorage.getItem(UNLOCKED_CHARS_KEY);
    if (legacyUnlocked) {
      const parsedUnlocked = JSON.parse(legacyUnlocked);
      if (Array.isArray(parsedUnlocked)) {
        unlockedRaw = Array.isArray(unlockedRaw)
          ? [...unlockedRaw, ...parsedUnlocked]
          : parsedUnlocked;
      }
    }

    const savedSkins = localStorage.getItem(UNLOCKED_SKINS_KEY);
    if (savedSkins) {
      const parsedSkins = JSON.parse(savedSkins);
      if (Array.isArray(parsedSkins)) {
        unlockedSkinsRaw = Array.isArray(unlockedSkinsRaw)
          ? [...unlockedSkinsRaw, ...parsedSkins]
          : parsedSkins;
      }
    }

    const savedBundles = localStorage.getItem(UNLOCKED_BUNDLES_KEY);
    if (savedBundles) {
      const parsedBundles = JSON.parse(savedBundles);
      if (Array.isArray(parsedBundles)) {
        unlockedBundlesRaw = Array.isArray(unlockedBundlesRaw)
          ? [...unlockedBundlesRaw, ...parsedBundles]
          : parsedBundles;
      }
    }

    const savedChar = localStorage.getItem(SELECTED_CHAR_KEY);
    if (savedChar) selectedCharacter = savedChar;

    const savedSkin = localStorage.getItem(SELECTED_SKIN_KEY);
    if (savedSkin) selectedSkin = savedSkin;

    const savedMap = localStorage.getItem(SELECTED_MAP_KEY);
    if (savedMap) selectedMap = savedMap;

    syncedUid = localStorage.getItem(SYNCED_UID_KEY);
  } catch {
    // ignore storage read failures
  }

  return {
    data: sanitizeProgress({
      bestScore,
      totalCoins,
      unlockedIds: unlockedRaw as CharacterId[],
      unlockedSkins: unlockedSkinsRaw as SkinId[],
      unlockedBundles: unlockedBundlesRaw as BundleId[],
      selectedCharacter: selectedCharacter as CharacterId,
      selectedSkin: selectedSkin as SkinId,
      selectedMap: selectedMap as MapId,
      totalDistance: totalDistance as number,
      totalGemsCollected: totalGemsCollected as number,
      totalGoldCollected: totalGoldCollected as number,
      totalRuns: totalRuns as number,
      claimedAchievements: claimedAchievementsRaw as AchievementId[],
      schemaVersion: SAVE_SCHEMA_VERSION,
    }),
    syncedUid,
  };
}

export function writeLocalProgress(data: PlayerProgressData, syncedUid?: string | null): void {
  const clean = sanitizeProgress(data);
  try {
    localStorage.setItem(BEST_SCORE_KEY, String(clean.bestScore));
    localStorage.setItem(COINS_BANK_KEY, String(clean.totalCoins));
    localStorage.setItem(UNLOCKED_CHARS_KEY, JSON.stringify(clean.unlockedIds));
    localStorage.setItem(UNLOCKED_SKINS_KEY, JSON.stringify(clean.unlockedSkins));
    localStorage.setItem(UNLOCKED_BUNDLES_KEY, JSON.stringify(clean.unlockedBundles));
    localStorage.setItem(SELECTED_CHAR_KEY, clean.selectedCharacter);
    localStorage.setItem(SELECTED_SKIN_KEY, clean.selectedSkin);
    localStorage.setItem(SELECTED_MAP_KEY, clean.selectedMap);
    localStorage.setItem(SAVE_SNAPSHOT_KEY, JSON.stringify(clean));
    if (syncedUid !== undefined) {
      if (syncedUid) localStorage.setItem(SYNCED_UID_KEY, syncedUid);
      else localStorage.removeItem(SYNCED_UID_KEY);
    }
  } catch {
    // ignore quota errors
  }
}

export function formatBackupJson(data: PlayerProgressData): string {
  return JSON.stringify(sanitizeProgress(data), null, 2);
}

export function parseBackupJson(jsonText: string): PlayerProgressData | null {
  try {
    const parsed = JSON.parse(jsonText);
    if (!parsed || typeof parsed !== 'object') return null;
    return sanitizeProgress(parsed as Partial<PlayerProgressData>);
  } catch {
    return null;
  }
}
