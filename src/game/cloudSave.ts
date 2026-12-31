import {
  doc,
  getDoc,
  getDocFromCache,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import {
  OperationType,
  db,
  handleFirestoreError,
  isFirestoreOfflineError,
} from '../firebase';
import { PlayerProgressData, sanitizeProgress } from './saveData';

const COLLECTION = 'playerSaves';

export class CloudOfflineError extends Error {
  constructor() {
    super('Cloud save is offline; local save is safe.');
    this.name = 'CloudOfflineError';
  }
}

export async function fetchCloudSave(uid: string): Promise<PlayerProgressData | null> {
  const path = `${COLLECTION}/${uid}`;
  const ref = doc(db, COLLECTION, uid);
  try {
    const snap = await getDoc(ref);
    if (!snap.exists()) return null;
    const raw = snap.data() as Partial<PlayerProgressData>;
    return sanitizeProgress(raw);
  } catch (error) {
    if (isFirestoreOfflineError(error)) {
      try {
        const cached = await getDocFromCache(ref);
        if (cached.exists()) {
          return sanitizeProgress(cached.data() as Partial<PlayerProgressData>);
        }
      } catch {
        // ignore cache miss when offline
      }
      throw new CloudOfflineError();
    }
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function saveCloudProgress(
  uid: string,
  progress: PlayerProgressData,
  existsInCloud: boolean
): Promise<boolean> {
  const path = `${COLLECTION}/${uid}`;
  const clean = sanitizeProgress(progress);
  const ref = doc(db, COLLECTION, uid);

  let shouldUpdate = existsInCloud;
  let existingData: Partial<PlayerProgressData> | null = null;

  try {
    if (!shouldUpdate) {
      const snap = await getDoc(ref);
      if (snap.exists()) {
        shouldUpdate = true;
        existingData = sanitizeProgress(snap.data() as Partial<PlayerProgressData>);
      }
    }

    if (!shouldUpdate) {
      await setDoc(ref, {
        ownerId: uid,
        bestScore: clean.bestScore,
        totalCoins: clean.totalCoins,
        unlockedIds: clean.unlockedIds,
        unlockedSkins: clean.unlockedSkins,
        unlockedBundles: clean.unlockedBundles,
        selectedCharacter: clean.selectedCharacter,
        selectedSkin: clean.selectedSkin,
        selectedMap: clean.selectedMap,
        totalDistance: clean.totalDistance,
        totalGemsCollected: clean.totalGemsCollected,
        totalGoldCollected: clean.totalGoldCollected,
        totalRuns: clean.totalRuns,
        claimedAchievements: clean.claimedAchievements,
        schemaVersion: clean.schemaVersion,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      return true;
    }

    const merged = existingData
      ? sanitizeProgress({
          bestScore: Math.max(existingData.bestScore ?? 0, clean.bestScore),
          totalCoins: clean.totalCoins,
          unlockedIds: [...(existingData.unlockedIds ?? []), ...clean.unlockedIds],
          unlockedSkins: [...(existingData.unlockedSkins ?? []), ...clean.unlockedSkins],
          unlockedBundles: [...(existingData.unlockedBundles ?? []), ...clean.unlockedBundles],
          selectedCharacter: clean.selectedCharacter,
          selectedSkin: clean.selectedSkin,
          selectedMap: clean.selectedMap,
          totalDistance: Math.max(existingData.totalDistance ?? 0, clean.totalDistance),
          totalGemsCollected: Math.max(
            existingData.totalGemsCollected ?? 0,
            clean.totalGemsCollected
          ),
          totalGoldCollected: Math.max(
            existingData.totalGoldCollected ?? 0,
            clean.totalGoldCollected
          ),
          totalRuns: Math.max(existingData.totalRuns ?? 0, clean.totalRuns),
          claimedAchievements: [
            ...(existingData.claimedAchievements ?? []),
            ...clean.claimedAchievements,
          ],
          schemaVersion: Math.max(existingData.schemaVersion ?? 1, clean.schemaVersion),
        })
      : clean;

    await updateDoc(ref, {
      bestScore: merged.bestScore,
      totalCoins: merged.totalCoins,
      unlockedIds: merged.unlockedIds,
      unlockedSkins: merged.unlockedSkins,
      unlockedBundles: merged.unlockedBundles,
      selectedCharacter: merged.selectedCharacter,
      selectedSkin: merged.selectedSkin,
      selectedMap: merged.selectedMap,
      totalDistance: merged.totalDistance,
      totalGemsCollected: merged.totalGemsCollected,
      totalGoldCollected: merged.totalGoldCollected,
      totalRuns: merged.totalRuns,
      claimedAchievements: merged.claimedAchievements,
      schemaVersion: merged.schemaVersion,
      updatedAt: serverTimestamp(),
    });
    return true;
  } catch (error) {
    if (isFirestoreOfflineError(error)) {
      throw new CloudOfflineError();
    }
    handleFirestoreError(error, shouldUpdate ? OperationType.UPDATE : OperationType.CREATE, path);
  }
}
