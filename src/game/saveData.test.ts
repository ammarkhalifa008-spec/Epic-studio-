import assert from 'node:assert/strict';
import test from 'node:test';
import { ACHIEVEMENTS, canClaimAchievement, countClaimableAchievements } from './achievements';
import { FREE_CHARACTER_IDS } from './characters';
import {
  formatBackupJson,
  mergeProgress,
  parseBackupJson,
  sanitizeClaimedAchievements,
  sanitizeProgress,
  sanitizeUnlockedIds,
} from './saveData';
import { BUNDLES, SKINS } from './skins';

test('sanitizeUnlockedIds always keeps the 5 free characters and removes invalid IDs', () => {
  const result = sanitizeUnlockedIds(['zain', 'unknown_hacker', 42, 'yusuf']);
  for (const id of FREE_CHARACTER_IDS) {
    assert.ok(result.includes(id), `Expected free char ${id} to stay unlocked`);
  }
  assert.ok(result.includes('zain'));
  assert.ok(result.includes('yusuf'));
  assert.ok(!result.includes('unknown_hacker' as never));
});

test('mergeProgress combines guest coins and unlocks on first sign-in without losing purchases', () => {
  const local = sanitizeProgress({
    bestScore: 1400,
    totalCoins: 250,
    unlockedIds: [...FREE_CHARACTER_IDS, 'zain'],
    selectedCharacter: 'zain',
    selectedMap: 'snow',
  });
  const cloud = sanitizeProgress({
    bestScore: 5200,
    totalCoins: 600,
    unlockedIds: [...FREE_CHARACTER_IDS, 'bilal'],
    selectedCharacter: 'bilal',
    selectedMap: 'rain',
  });

  const merged = mergeProgress(local, cloud, true);
  assert.equal(merged.bestScore, 5200);
  assert.equal(merged.totalCoins, 850);
  assert.ok(merged.unlockedIds.includes('zain'));
  assert.ok(merged.unlockedIds.includes('bilal'));
  assert.equal(merged.selectedCharacter, 'zain');
  assert.equal(merged.selectedMap, 'snow');
});

test('mergeProgress never drops best score or unlocked characters on already-linked updates', () => {
  const local = sanitizeProgress({
    bestScore: 900,
    totalCoins: 100,
    unlockedIds: [...FREE_CHARACTER_IDS, 'zain', 'saad'],
    selectedCharacter: 'saad',
    selectedMap: 'city',
  });
  const cloud = sanitizeProgress({
    bestScore: 4500,
    totalCoins: 450,
    unlockedIds: [...FREE_CHARACTER_IDS, 'zain'],
    selectedCharacter: 'zain',
    selectedMap: 'rain',
  });

  const merged = mergeProgress(local, cloud, false);
  assert.equal(merged.bestScore, 4500);
  // Local bought Saad offline so local balance (100) is preserved accurately
  assert.equal(merged.totalCoins, 100);
  assert.ok(merged.unlockedIds.includes('zain'));
  assert.ok(merged.unlockedIds.includes('saad'));
});

test('backup export/import round-trips safely and rejects corrupt JSON', () => {
  const original = sanitizeProgress({
    bestScore: 6800,
    totalCoins: 920,
    unlockedIds: [...FREE_CHARACTER_IDS, 'zain', 'tariq', 'omar', 'ayan', 'rafik'],
    unlockedSkins: ['default', 'purple_skin', 'shadow_neon', 'crimson_blaze', 'ocean_frost'],
    unlockedBundles: ['shadow_bundle'],
    selectedCharacter: 'rafik',
    selectedSkin: 'purple_skin',
    selectedMap: 'jungle',
  });
  const json = formatBackupJson(original);
  const parsed = parseBackupJson(json);
  assert.deepEqual(parsed, original);
  assert.equal(parseBackupJson('{not valid json'), null);
});

test('10000 score awards Special Bundle and 25000 score awards Gold Bundle automatically', () => {
  const below10k = sanitizeProgress({ bestScore: 9999 });
  assert.ok(!below10k.unlockedBundles.includes('special_bundle'));
  assert.ok(!below10k.unlockedSkins.includes('special_diamond'));

  const at10k = sanitizeProgress({ bestScore: 10000 });
  assert.ok(at10k.unlockedBundles.includes('special_bundle'));
  assert.ok(at10k.unlockedSkins.includes('special_diamond'));
  assert.ok(!at10k.unlockedBundles.includes('gold_bundle'));

  const at25k = sanitizeProgress({ bestScore: 25000 });
  assert.ok(at25k.unlockedBundles.includes('special_bundle'));
  assert.ok(at25k.unlockedBundles.includes('gold_bundle'));
  assert.ok(at25k.unlockedSkins.includes('gold_champion'));
});

test('achievements track milestones, prevent double-claims, and persist 22 skins / 6 bundles', () => {
  assert.equal(SKINS.length, 22);
  assert.equal(BUNDLES.length, 6);
  assert.equal(ACHIEVEMENTS.length, 12);

  const stats = {
    bestScore: 5200,
    totalDistance: 650,
    totalGemsCollected: 4,
    totalGoldCollected: 250,
    totalRuns: 2,
  };
  assert.equal(countClaimableAchievements(stats, []), 4);
  assert.equal(canClaimAchievement('dist_500', stats, new Set()), true);
  assert.equal(canClaimAchievement('dist_500', stats, new Set(['dist_500'])), false);
  assert.equal(canClaimAchievement('dist_2500', stats, new Set()), false);
  assert.deepEqual(sanitizeClaimedAchievements(['dist_500', 'bogus_id']), ['dist_500']);

  const saved = sanitizeProgress({
    unlockedBundles: ['neon_street_bundle', 'mythic_bundle'],
    selectedSkin: 'void_prism',
    totalDistance: 1200,
    totalGemsCollected: 8,
    totalGoldCollected: 540,
    totalRuns: 6,
    claimedAchievements: ['dist_500', 'gems_3'],
  });
  assert.ok(saved.unlockedSkins.includes('hyper_magenta'));
  assert.ok(saved.unlockedSkins.includes('void_prism'));
  assert.equal(saved.selectedSkin, 'void_prism');

  const merged = mergeProgress(saved, sanitizeProgress({ totalDistance: 800, claimedAchievements: ['runs_5'] }), false);
  assert.equal(merged.totalDistance, 1200);
  assert.deepEqual(merged.claimedAchievements, ['dist_500', 'gems_3', 'runs_5']);
});
