import { onAuthStateChanged, signInWithPopup, signOut } from 'firebase/auth';
import { useCallback, useEffect, useRef, useState } from 'react';
import { AchievementsModal } from './components/AchievementsModal';
import { CloudUserView } from './components/CloudSaveControl';
import { GameHud } from './components/GameHud';
import { SkinsModal } from './components/SkinsModal';
import { StatusModal } from './components/StatusModal';
import { TitleScreen } from './components/TitleScreen';
import { auth, googleProvider, testConnection } from './firebase';
import { AchievementId, countClaimableAchievements } from './game/achievements';
import { CharacterId, FREE_CHARACTER_IDS, MapId } from './game/characters';
import { CloudOfflineError, fetchCloudSave, saveCloudProgress } from './game/cloudSave';
import { FrendRunEngine, HudSnapshot } from './game/engine';
import { BundleId, SkinId } from './game/skins';
import {
  PlayerProgressData,
  formatBackupJson,
  mergeProgress,
  parseBackupJson,
  readLocalProgress,
  writeLocalProgress,
} from './game/saveData';

const INITIAL_HUD: HudSnapshot = {
  phase: 'title',
  characterId: 'ammar',
  mapId: 'city',
  score: 0,
  bestScore: 0,
  distance: 0,
  goldCoins: 0,
  totalCoins: 0,
  unlockedIds: FREE_CHARACTER_IDS,
  unlockedSkins: ['default'],
  unlockedBundles: [],
  selectedSkin: 'default',
  totalDistance: 0,
  totalGemsCollected: 0,
  totalGoldCollected: 0,
  totalRuns: 0,
  claimedAchievements: [],
  bundleBannerVisible: false,
  bundleBannerTitle: '',
  bundleBannerSub: '',
  purpleCoins: 0,
  fireCharges: 0,
  waterCharges: 0,
  zakiActive: false,
  zakiBannerVisible: false,
  zakiRetreatBannerVisible: false,
  zakiMagmaWallsSpawned: 0,
  magmaWallsBroken: 0,
  umarActive: false,
  umarBannerVisible: false,
  umarRetreatBannerVisible: false,
  umarIceWallsSpawned: 0,
  iceWallsBroken: 0,
  abilityReady: false,
  abilityActive: false,
  abilityTimer: 0,
  abilityDuration: 10,
  smashedCount: 0,
  speedKmh: 51,
  muted: false,
  crashReason: '',
};

export default function App() {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const engineRef = useRef<FrendRunEngine | null>(null);
  const cloudExistsRef = useRef(false);
  const activeUidRef = useRef<string | null>(null);
  const saveTimerRef = useRef<number | null>(null);

  const [hud, setHud] = useState<HudSnapshot>(INITIAL_HUD);
  const [skinsOpen, setSkinsOpen] = useState(false);
  const [achievementsOpen, setAchievementsOpen] = useState(false);
  const [cloudUser, setCloudUser] = useState<CloudUserView | null>(null);
  const [cloudStatus, setCloudStatus] = useState<'idle' | 'syncing' | 'saved' | 'error'>('idle');
  const [cloudMessage, setCloudMessage] = useState('');

  const pushToCloud = useCallback(async (uid: string, data: PlayerProgressData) => {
    setCloudStatus('syncing');
    try {
      await saveCloudProgress(uid, data, cloudExistsRef.current);
      cloudExistsRef.current = true;
      writeLocalProgress(data, uid);
      setCloudStatus('saved');
      setCloudMessage('');
    } catch (err) {
      setCloudStatus('error');
      setCloudMessage(
        err instanceof CloudOfflineError
          ? 'Offline — saved locally. Will sync when online.'
          : 'Saved locally — will retry when online.'
      );
    }
  }, []);

  const scheduleCloudSave = useCallback(
    (data: PlayerProgressData) => {
      const uid = activeUidRef.current;
      if (!uid) return;
      if (saveTimerRef.current !== null) {
        window.clearTimeout(saveTimerRef.current);
      }
      saveTimerRef.current = window.setTimeout(() => {
        saveTimerRef.current = null;
        void pushToCloud(uid, data);
      }, 1000);
    },
    [pushToCloud]
  );

  useEffect(() => {
    void testConnection();
  }, []);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    const engine = new FrendRunEngine(
      mount,
      (snapshot) => setHud(snapshot),
      (progress) => scheduleCloudSave(progress)
    );
    engineRef.current = engine;

    const params = new URLSearchParams(window.location.search);
    if (params.get('autostart') === '1') {
      engine.startRun(false);
    }

    return () => {
      if (saveTimerRef.current !== null) {
        window.clearTimeout(saveTimerRef.current);
      }
      engine.dispose();
      engineRef.current = null;
    };
  }, [scheduleCloudSave]);

  useEffect(() => {
    let authRun = 0;
    let currentUid: string | null = null;

    const syncUser = async (uid: string, runId: number) => {
      setCloudStatus('syncing');
      try {
        const local = readLocalProgress();
        const cloud = await fetchCloudSave(uid);
        if (runId !== authRun) return;
        cloudExistsRef.current = cloud !== null;

        const isFirstLinkForDevice = local.syncedUid !== uid;
        const merged = mergeProgress(local.data, cloud, isFirstLinkForDevice);

        engineRef.current?.applyExternalProgress(merged);
        await saveCloudProgress(uid, merged, cloud !== null);
        if (runId !== authRun) return;
        cloudExistsRef.current = true;
        activeUidRef.current = uid;
        writeLocalProgress(merged, uid);
        setCloudStatus('saved');
        setCloudMessage('');
      } catch (err) {
        if (runId !== authRun) return;
        setCloudStatus('error');
        setCloudMessage(
          err instanceof CloudOfflineError
            ? 'Offline — playing with local save. Will sync when online.'
            : 'Could not sync right now. Local save is safe.'
        );
      }
    };

    const handleOnline = () => {
      if (currentUid && activeUidRef.current === null) {
        void syncUser(currentUid, ++authRun);
      } else if (currentUid) {
        const data = engineRef.current?.getProgressData() ?? readLocalProgress().data;
        void pushToCloud(currentUid, data);
      }
    };

    window.addEventListener('online', handleOnline);

    const unsub = onAuthStateChanged(auth, async (user) => {
      const runId = ++authRun;
      if (!user) {
        currentUid = null;
        if (saveTimerRef.current !== null) {
          window.clearTimeout(saveTimerRef.current);
          saveTimerRef.current = null;
        }
        activeUidRef.current = null;
        cloudExistsRef.current = false;
        setCloudUser(null);
        setCloudStatus('idle');
        setCloudMessage('');
        return;
      }

      currentUid = user.uid;
      activeUidRef.current = null;
      setCloudUser({
        uid: user.uid,
        displayName: user.displayName,
        email: user.email,
      });
      await syncUser(user.uid, runId);
    });
    return () => {
      authRun += 1;
      window.removeEventListener('online', handleOnline);
      unsub();
    };
  }, [pushToCloud]);

  const handleSignIn = async () => {
    setCloudMessage('');
    try {
      await signInWithPopup(auth, googleProvider);
    } catch {
      setCloudMessage('Sign-in was cancelled or blocked.');
    }
  };

  const handleSignOut = async () => {
    try {
      await signOut(auth);
    } catch {
      // ignore sign-out failures
    }
  };

  const handleExportBackup = () => {
    const data = engineRef.current?.getProgressData() ?? readLocalProgress().data;
    const blob = new Blob([formatBackupJson(data)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'fun-run-save.json';
    a.click();
    URL.revokeObjectURL(url);
    setCloudMessage('Backup file downloaded.');
  };

  const handleImportBackup = (jsonText: string) => {
    const parsed = parseBackupJson(jsonText);
    if (!parsed) {
      setCloudMessage('Invalid save file.');
      return;
    }
    const current = engineRef.current?.getProgressData() ?? readLocalProgress().data;
    const merged = mergeProgress(current, parsed, true);
    engineRef.current?.applyExternalProgress(merged);
    if (activeUidRef.current) {
      void pushToCloud(activeUidRef.current, merged);
    }
    setCloudMessage('Save restored and merged!');
  };

  const handleSelectCharacter = (id: CharacterId) => {
    engineRef.current?.selectCharacter(id);
  };

  const handleSelectMap = (id: MapId) => {
    engineRef.current?.selectMap(id);
  };

  const achievementStats = {
    bestScore: hud.bestScore,
    totalDistance: hud.totalDistance,
    totalGemsCollected: hud.totalGemsCollected,
    totalGoldCollected: hud.totalGoldCollected,
    totalRuns: hud.totalRuns,
  };
  const claimableAchievementsCount = countClaimableAchievements(
    achievementStats,
    hud.claimedAchievements
  );

  return (
    <main className="relative h-screen w-screen overflow-hidden bg-[#1b2434]">
      <div
        ref={mountRef}
        data-testid="game-canvas-container"
        className="fixed inset-0 h-full w-full"
      />

      {hud.phase === 'title' && (
        <TitleScreen
          selectedId={hud.characterId}
          selectedMap={hud.mapId}
          bestScore={hud.bestScore}
          totalCoins={hud.totalCoins}
          unlockedIds={hud.unlockedIds}
          selectedSkin={hud.selectedSkin}
          unlockedSkinsCount={hud.unlockedSkins.length}
          claimableAchievementsCount={claimableAchievementsCount}
          cloudUser={cloudUser}
          cloudStatus={cloudStatus}
          cloudMessage={cloudMessage}
          onSignIn={handleSignIn}
          onSignOut={handleSignOut}
          onExportBackup={handleExportBackup}
          onImportBackup={handleImportBackup}
          onSelect={handleSelectCharacter}
          onUnlock={(id) => engineRef.current?.unlockCharacter(id)}
          onSelectMap={handleSelectMap}
          onOpenSkins={() => {
            setAchievementsOpen(false);
            setSkinsOpen(true);
          }}
          onOpenAchievements={() => {
            setSkinsOpen(false);
            setAchievementsOpen(true);
          }}
          onStart={() => engineRef.current?.startRun()}
        />
      )}

      {hud.phase === 'title' && skinsOpen && (
        <SkinsModal
          totalCoins={hud.totalCoins}
          bestScore={hud.bestScore}
          unlockedSkins={hud.unlockedSkins}
          unlockedBundles={hud.unlockedBundles}
          selectedSkin={hud.selectedSkin}
          onClose={() => setSkinsOpen(false)}
          onSelectSkin={(id: SkinId) => engineRef.current?.selectSkin(id)}
          onBuySkin={(id: SkinId) => engineRef.current?.buySkin(id)}
          onBuyBundle={(id: BundleId) => engineRef.current?.buyBundle(id)}
        />
      )}

      {hud.phase === 'title' && achievementsOpen && (
        <AchievementsModal
          totalCoins={hud.totalCoins}
          stats={achievementStats}
          claimedAchievements={hud.claimedAchievements}
          onClose={() => setAchievementsOpen(false)}
          onClaim={(id: AchievementId) => engineRef.current?.claimAchievement(id)}
          onClaimAll={() => engineRef.current?.claimAllAchievements()}
        />
      )}

      {hud.phase === 'playing' && (
        <GameHud
          hud={hud}
          onPause={() => engineRef.current?.togglePause()}
          onRestart={() => engineRef.current?.startRun()}
          onMute={() => engineRef.current?.toggleMute()}
          onMoveLeft={() => engineRef.current?.inputLane(-1)}
          onMoveRight={() => engineRef.current?.inputLane(1)}
          onJump={() => engineRef.current?.inputJump()}
          onRoll={() => engineRef.current?.inputRoll()}
        />
      )}

      {(hud.phase === 'paused' || hud.phase === 'gameover') && (
        <StatusModal
          hud={hud}
          onResume={() => engineRef.current?.togglePause()}
          onRestart={() => engineRef.current?.startRun()}
          onTitle={() => engineRef.current?.returnToTitle()}
          onSelectMap={handleSelectMap}
        />
      )}
    </main>
  );
}
