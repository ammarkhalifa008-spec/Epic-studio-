export type AchievementId =
  | 'dist_500'
  | 'dist_2500'
  | 'dist_10000'
  | 'gems_3'
  | 'gems_15'
  | 'gems_50'
  | 'coins_200'
  | 'coins_2000'
  | 'coins_10000'
  | 'runs_5'
  | 'score_5000'
  | 'score_15000';

export type AchievementCategory = 'distance' | 'gems' | 'coins' | 'runs';

export interface AchievementStats {
  bestScore: number;
  totalDistance: number;
  totalGemsCollected: number;
  totalGoldCollected: number;
  totalRuns: number;
}

export interface AchievementSpec {
  id: AchievementId;
  title: string;
  description: string;
  category: AchievementCategory;
  target: number;
  unit: string;
  rewardCoins: number;
}

export const ACHIEVEMENTS: AchievementSpec[] = [
  {
    id: 'dist_500',
    title: 'Warm-Up Runner',
    description: 'Run 500 meters total',
    category: 'distance',
    target: 500,
    unit: 'm',
    rewardCoins: 250,
  },
  {
    id: 'dist_2500',
    title: 'Street Sprinter',
    description: 'Run 2,500 meters total',
    category: 'distance',
    target: 2500,
    unit: 'm',
    rewardCoins: 600,
  },
  {
    id: 'dist_10000',
    title: 'Track Legend',
    description: 'Run 10,000 meters total',
    category: 'distance',
    target: 10000,
    unit: 'm',
    rewardCoins: 1500,
  },
  {
    id: 'gems_3',
    title: 'First Spark',
    description: 'Collect 3 purple gems',
    category: 'gems',
    target: 3,
    unit: 'gems',
    rewardCoins: 200,
  },
  {
    id: 'gems_15',
    title: 'Gem Hunter',
    description: 'Collect 15 purple gems',
    category: 'gems',
    target: 15,
    unit: 'gems',
    rewardCoins: 650,
  },
  {
    id: 'gems_50',
    title: 'Purple Master',
    description: 'Collect 50 purple gems',
    category: 'gems',
    target: 50,
    unit: 'gems',
    rewardCoins: 1800,
  },
  {
    id: 'coins_200',
    title: 'Coin Collector',
    description: 'Pick up 200 coins total',
    category: 'coins',
    target: 200,
    unit: 'coins',
    rewardCoins: 300,
  },
  {
    id: 'coins_2000',
    title: 'Treasure Hunter',
    description: 'Pick up 2,000 coins total',
    category: 'coins',
    target: 2000,
    unit: 'coins',
    rewardCoins: 900,
  },
  {
    id: 'coins_10000',
    title: 'Vault Tycoon',
    description: 'Pick up 10,000 coins total',
    category: 'coins',
    target: 10000,
    unit: 'coins',
    rewardCoins: 2500,
  },
  {
    id: 'runs_5',
    title: 'Regular Runner',
    description: 'Finish 5 runs',
    category: 'runs',
    target: 5,
    unit: 'runs',
    rewardCoins: 350,
  },
  {
    id: 'score_5000',
    title: 'Speed Demon',
    description: 'Reach 5,000 best score',
    category: 'runs',
    target: 5000,
    unit: 'pts',
    rewardCoins: 1000,
  },
  {
    id: 'score_15000',
    title: 'Unstoppable',
    description: 'Reach 15,000 best score',
    category: 'runs',
    target: 15000,
    unit: 'pts',
    rewardCoins: 3000,
  },
];

export const ALLOWED_ACHIEVEMENT_IDS: AchievementId[] = ACHIEVEMENTS.map((a) => a.id);

export const ACHIEVEMENT_MAP: Record<AchievementId, AchievementSpec> = Object.fromEntries(
  ACHIEVEMENTS.map((a) => [a.id, a])
) as Record<AchievementId, AchievementSpec>;

export function getAchievementCurrentValue(
  spec: AchievementSpec,
  stats: AchievementStats
): number {
  switch (spec.category) {
    case 'distance':
      return Math.max(0, Math.floor(stats.totalDistance));
    case 'gems':
      return Math.max(0, Math.floor(stats.totalGemsCollected));
    case 'coins':
      return Math.max(0, Math.floor(stats.totalGoldCollected));
    case 'runs':
      return spec.id.startsWith('score_')
        ? Math.max(0, Math.floor(stats.bestScore))
        : Math.max(0, Math.floor(stats.totalRuns));
  }
}

export function isAchievementComplete(
  spec: AchievementSpec,
  stats: AchievementStats
): boolean {
  return getAchievementCurrentValue(spec, stats) >= spec.target;
}

export function canClaimAchievement(
  id: AchievementId,
  stats: AchievementStats,
  claimedIds: Set<AchievementId>
): boolean {
  if (claimedIds.has(id)) return false;
  const spec = ACHIEVEMENT_MAP[id];
  if (!spec) return false;
  return isAchievementComplete(spec, stats);
}

export function countClaimableAchievements(
  stats: AchievementStats,
  claimedIds: AchievementId[]
): number {
  const claimedSet = new Set<AchievementId>(claimedIds);
  let count = 0;
  for (const spec of ACHIEVEMENTS) {
    if (!claimedSet.has(spec.id) && isAchievementComplete(spec, stats)) {
      count += 1;
    }
  }
  return count;
}
