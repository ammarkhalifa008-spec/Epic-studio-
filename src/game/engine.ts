import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  ACHIEVEMENT_MAP,
  ACHIEVEMENTS,
  AchievementId,
  canClaimAchievement,
} from './achievements';
import { soundEngine } from './audio';
import {
  CharacterId,
  CHARACTERS,
  FREE_CHARACTER_IDS,
  MapId,
  getCharacter,
  getMap,
} from './characters';
import {
  ChaserRig,
  CharacterRig,
  applySkinToRig,
  createCatenaryArch,
  createChaserRig,
  createCharacterRig,
  createFireOrbMesh,
  createGoldCoinMesh,
  createHighBarrierMesh,
  createHighwayCarMesh,
  createIceWallMesh,
  createLampPost,
  createLowBarrierMesh,
  createMagmaWallMesh,
  createPurpleCoinMesh,
  createTrainMesh,
  createTreeProp,
  createUmarVillainMesh,
  createWaterOrbMesh,
  createZakiVillainMesh,
} from './models';
import {
  CoinItem,
  JUMP_BUFFER_SEC,
  LANE_WIDTH,
  MAGNET_PULL_SPEED,
  ObstacleBox,
  PAPPU_TELEPORT_DIST,
  PAPPU_TELEPORT_INTERVAL_SEC,
  PlayerSimState,
  ROLL_BUFFER_SEC,
  buildChunkPattern,
  canUnlockCharacter,
  clampLane,
  collectCoin,
  createInitialPlayerState,
  didCollectCoinSwept,
  finishUmarRetreat,
  finishZakiRetreat,
  getObstacleDimensions,
  getObstacleRampLength,
  getSupportSurfaceY,
  getTargetSpeed,
  isAbilityReady,
  laneToX,
  recordUmarIceWallSpawned,
  recordZakiMagmaWallSpawned,
  resolveObstacleCollision,
  shouldMagnetAttract,
  shouldSpawnUmarIceWall,
  shouldSpawnZakiMagmaWall,
  stepPlayerAbility,
  stepVerticalPhysics,
  tryActivateAbility,
  updateUmarEncounter,
  updateZakiEncounter,
} from './rules';
import {
  PlayerProgressData,
  SAVE_SCHEMA_VERSION,
  readLocalProgress,
  sanitizeProgress,
  writeLocalProgress,
} from './saveData';
import {
  ALLOWED_SKIN_IDS,
  BundleId,
  SkinId,
  canBuyBundle,
  canBuySkin,
  checkMilestoneBundles,
  getBundle,
  getSkin,
} from './skins';
import { ProceduralTexturePack, createProceduralTexturePack } from './textures';

export type GamePhase = 'title' | 'playing' | 'paused' | 'gameover';

export interface HudSnapshot {
  phase: GamePhase;
  characterId: CharacterId;
  mapId: MapId;
  score: number;
  bestScore: number;
  distance: number;
  goldCoins: number;
  totalCoins: number;
  unlockedIds: CharacterId[];
  unlockedSkins: SkinId[];
  unlockedBundles: BundleId[];
  selectedSkin: SkinId;
  totalDistance: number;
  totalGemsCollected: number;
  totalGoldCollected: number;
  totalRuns: number;
  claimedAchievements: AchievementId[];
  bundleBannerVisible: boolean;
  bundleBannerTitle: string;
  bundleBannerSub: string;
  purpleCoins: number;
  fireCharges: number;
  waterCharges: number;
  zakiActive: boolean;
  zakiBannerVisible: boolean;
  zakiRetreatBannerVisible: boolean;
  zakiMagmaWallsSpawned: number;
  magmaWallsBroken: number;
  umarActive: boolean;
  umarBannerVisible: boolean;
  umarRetreatBannerVisible: boolean;
  umarIceWallsSpawned: number;
  iceWallsBroken: number;
  abilityReady: boolean;
  abilityActive: boolean;
  abilityTimer: number;
  abilityDuration: number;
  smashedCount: number;
  speedKmh: number;
  muted: boolean;
  crashReason: string;
}

interface ObstacleEntity {
  data: ObstacleBox;
  mesh: THREE.Group;
  shadow: THREE.Mesh;
}

interface CoinEntity {
  data: CoinItem;
  mesh: THREE.Group;
  shadow: THREE.Mesh;
  baseY: number;
}

interface Particle {
  active: boolean;
  life: number;
  maxLife: number;
  px: number;
  py: number;
  pz: number;
  vx: number;
  vy: number;
  vz: number;
  scale: number;
  color: THREE.Color;
}

interface WeatherDrop {
  x: number;
  y: number;
  z: number;
  speedY: number;
  driftX: number;
}

const SEG_LENGTH = 28;
const SEG_COUNT = 6;
const PARTICLE_COUNT = 120;
const WEATHER_COUNT = 180;

const TRAIN_LIVERIES: [number, number][] = [
  [0x1e40af, 0xf59e0b],
  [0xb91c1c, 0xfef3c7],
  [0x0f766e, 0xfacc15],
  [0x374151, 0x38bdf8],
];

const CAR_LIVERIES: [number, number][] = [
  [0xef4444, 0xfef08a],
  [0x2563eb, 0xf8fafc],
  [0xf59e0b, 0x1e293b],
  [0x10b981, 0xfef9c3],
  [0xf8fafc, 0xe11d48],
  [0x7c3aed, 0x38bdf8],
];

const _mat4 = new THREE.Matrix4();
const _quat = new THREE.Quaternion();
const _euler = new THREE.Euler();
const _pos = new THREE.Vector3();
const _scl = new THREE.Vector3();
const _camTargetPos = new THREE.Vector3();
const _camTargetLook = new THREE.Vector3();
const _camCurrentLook = new THREE.Vector3(0, 1.4, -8);

function detectSoftwareGl(): boolean {
  try {
    const gl = document.createElement('canvas').getContext('webgl2');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

export class FrendRunEngine {
  private mount: HTMLElement;
  private onHudUpdate: (snap: HudSnapshot) => void;
  private onProgressChange?: (data: PlayerProgressData) => void;
  private renderer!: THREE.WebGLRenderer;
  private scene!: THREE.Scene;
  private camera!: THREE.PerspectiveCamera;
  private textures!: ProceduralTexturePack;
  private hemiLight!: THREE.HemisphereLight;
  private sunLight!: THREE.DirectionalLight;
  private skyMat!: THREE.MeshBasicMaterial;
  private ballastMat!: THREE.MeshStandardMaterial;
  private platformMat!: THREE.MeshStandardMaterial;
  private wallMat!: THREE.MeshStandardMaterial;
  private outerGroundMat!: THREE.MeshStandardMaterial;

  private isSoftwareGl = false;
  private phase: GamePhase = 'title';
  private selectedCharacter: CharacterId = 'ammar';
  private selectedMap: MapId = 'city';
  private sim: PlayerSimState = createInitialPlayerState('ammar');
  private bestScore = 0;
  private totalCoins = 0;
  private unlockedIds: Set<CharacterId> = new Set<CharacterId>(FREE_CHARACTER_IDS);
  private unlockedSkins: Set<SkinId> = new Set<SkinId>(['default']);
  private unlockedBundles: Set<BundleId> = new Set<BundleId>();
  private selectedSkin: SkinId = 'default';
  private totalDistance = 0;
  private totalGemsCollected = 0;
  private totalGoldCollected = 0;
  private totalRuns = 0;
  private claimedAchievements: Set<AchievementId> = new Set<AchievementId>();
  private runPurpleGems = 0;
  private fartTootTimer = 0;
  private bundleBannerTimer = 0;
  private bundleBannerTitle = '';
  private bundleBannerSub = '';
  private runCoinsBanked = false;
  private crashReason = '';

  private characterRigs: Record<CharacterId, CharacterRig> = {} as Record<CharacterId, CharacterRig>;
  private activeRig!: CharacterRig;
  private chaserRig!: ChaserRig;
  private chaserX = 0;
  private chaserZ = 3.2;
  private introTimer = 0;
  private introTrainGroup!: THREE.Group;
  private introTrainBroken = false;
  private introWhistlePlayed = false;
  private introDebris: {
    mesh: THREE.Mesh;
    vx: number;
    vy: number;
    vz: number;
    rx: number;
    ry: number;
    active: boolean;
  }[] = [];
  private arrestElapsed = 0;
  private arrestGrabBurstPlayed = false;
  private zakiMesh!: THREE.Group;
  private zakiBannerTimer = 0;
  private zakiRetreatBannerTimer = 0;
  private zakiRetreatTimer = 0;
  private umarMesh!: THREE.Group;
  private umarBannerTimer = 0;
  private umarRetreatBannerTimer = 0;
  private umarRetreatTimer = 0;
  private pappuTeleportTimer = 0;
  private currentSupportY = 0;
  private isSeededRun = false;

  private trackSegments: THREE.Group[] = [];
  private obstacles: ObstacleEntity[] = [];
  private coins: CoinEntity[] = [];
  private nextEntityId = 1;
  private spawnZ = -18;
  private chunkIndex = 0;
  private chunksSincePurple = 0;

  private sharedCoinDiscGeo!: THREE.CylinderGeometry;
  private sharedShadowGeo!: THREE.CircleGeometry;
  private sharedShadowMat!: THREE.MeshBasicMaterial;

  private particleMesh!: THREE.InstancedMesh;
  private particles: Particle[] = [];
  private particleCursor = 0;

  private weatherMesh!: THREE.InstancedMesh;
  private weatherMat!: THREE.MeshBasicMaterial;
  private weatherDrops: WeatherDrop[] = [];

  private elapsedRunSec = 0;
  private runTimeAll = 0;
  private speed = 16.5;
  private gaitPhase = 0;
  private squashX = 1;
  private squashY = 1;
  private trauma = 0;
  private hitstopTimer = 0;
  private deathDelayTimer = 0;
  private pendingGameOver = false;
  private koTopple = 0;

  private frameId = 0;
  private lastTimeMs = 0;
  private lastHudEmitMs = 0;
  private disposed = false;

  private touchStartX = 0;
  private touchStartY = 0;
  private lastTapTime = 0;
  private resizeObserver?: ResizeObserver;
  private seed = 20261226;

  constructor(
    mount: HTMLElement,
    onHudUpdate: (snap: HudSnapshot) => void,
    onProgressChange?: (data: PlayerProgressData) => void
  ) {
    this.mount = mount;
    this.onHudUpdate = onHudUpdate;
    this.onProgressChange = onProgressChange;

    const loaded = readLocalProgress().data;
    this.bestScore = loaded.bestScore;
    this.totalCoins = loaded.totalCoins;
    this.unlockedIds = new Set<CharacterId>([...FREE_CHARACTER_IDS, ...loaded.unlockedIds]);
    this.unlockedSkins = new Set<SkinId>(['default', ...loaded.unlockedSkins]);
    this.unlockedBundles = new Set<BundleId>(loaded.unlockedBundles);
    this.selectedCharacter = loaded.selectedCharacter;
    this.selectedSkin = loaded.selectedSkin;
    this.selectedMap = loaded.selectedMap;
    this.totalDistance = loaded.totalDistance;
    this.totalGemsCollected = loaded.totalGemsCollected;
    this.totalGoldCollected = loaded.totalGoldCollected;
    this.totalRuns = loaded.totalRuns;
    this.claimedAchievements = new Set<AchievementId>(loaded.claimedAchievements);
    this.sim = createInitialPlayerState(this.selectedCharacter);

    const params = new URLSearchParams(window.location.search);
    const mapParam = params.get('map');
    if (
      mapParam === 'snow' ||
      mapParam === 'rain' ||
      mapParam === 'city' ||
      mapParam === 'highway' ||
      mapParam === 'jungle'
    ) {
      this.selectedMap = mapParam;
    }
    const charParam = params.get('char');
    if (charParam && CHARACTERS.some((c) => c.id === charParam)) {
      this.selectedCharacter = charParam as CharacterId;
      this.sim = createInitialPlayerState(this.selectedCharacter);
    }
    const skinParam = params.get('skin');
    if (skinParam && ALLOWED_SKIN_IDS.includes(skinParam as SkinId)) {
      this.selectedSkin = skinParam as SkinId;
    }

    this.initScene();
    applySkinToRig(this.activeRig, this.selectedSkin);
    this.applyMapTheme(this.selectedMap);
    this.bindEvents();
    this.syncBodyState();
    this.emitHud(true);

    this.lastTimeMs = performance.now();
    this.loop();
  }

  private rng = (): number => {
    this.seed = (this.seed * 1664525 + 1013904223) % 4294967296;
    return this.seed / 4294967296;
  };

  private initScene() {
    this.isSoftwareGl = detectSoftwareGl();

    this.renderer = new THREE.WebGLRenderer({
      antialias: !this.isSoftwareGl,
      powerPreference: 'high-performance',
    });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.08;
    this.renderer.setPixelRatio(this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.shadowMap.enabled = !this.isSoftwareGl;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const width = this.mount.clientWidth || window.innerWidth;
    const height = this.mount.clientHeight || window.innerHeight;
    this.renderer.setSize(width, height);
    this.renderer.domElement.style.display = 'block';
    this.renderer.domElement.style.width = '100%';
    this.renderer.domElement.style.height = '100%';
    this.mount.appendChild(this.renderer.domElement);

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0xebd0b0);
    this.scene.fog = new THREE.Fog(0xebd0b0, 40, 130);

    this.camera = new THREE.PerspectiveCamera(60, width / height, 0.2, 220);
    const isNarrow = width < 640;
    this.camera.position.set(isNarrow ? 0.35 : 0.9, isNarrow ? 1.85 : 1.75, isNarrow ? 7.8 : 6.9);
    _camCurrentLook.set(isNarrow ? 0.0 : -0.3, isNarrow ? -0.35 : -0.18, -2.5);
    this.camera.lookAt(_camCurrentLook);

    const pmrem = new THREE.PMREMGenerator(this.renderer);
    this.scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    pmrem.dispose();

    this.textures = createProceduralTexturePack(this.renderer);

    // Sky backdrop dome
    const skyGeo = new THREE.SphereGeometry(165, 24, 16);
    this.skyMat = new THREE.MeshBasicMaterial({
      map: this.textures.skyMaps[this.selectedMap],
      side: THREE.BackSide,
      fog: false,
      depthWrite: false,
    });
    const skyDome = new THREE.Mesh(skyGeo, this.skyMat);
    skyDome.position.y = -12;
    this.scene.add(skyDome);

    this.hemiLight = new THREE.HemisphereLight(0x9bd0f2, 0xb08968, 1.05);
    this.scene.add(this.hemiLight);

    this.sunLight = new THREE.DirectionalLight(0xfff1d6, 2.05);
    this.sunLight.position.set(16, 28, 18);
    if (!this.isSoftwareGl) {
      this.sunLight.castShadow = true;
      this.sunLight.shadow.mapSize.set(1024, 1024);
      this.sunLight.shadow.camera.near = 2;
      this.sunLight.shadow.camera.far = 90;
      const d = 24;
      this.sunLight.shadow.camera.left = -d;
      this.sunLight.shadow.camera.right = d;
      this.sunLight.shadow.camera.top = d;
      this.sunLight.shadow.camera.bottom = -d;
      this.sunLight.shadow.bias = -0.0005;
      this.sunLight.shadow.normalBias = 0.025;
    }
    this.scene.add(this.sunLight);
    this.scene.add(this.sunLight.target);

    const rim = new THREE.DirectionalLight(0xffd6a5, 0.55);
    rim.position.set(-14, 12, -24);
    this.scene.add(rim);

    this.sharedCoinDiscGeo = new THREE.CylinderGeometry(0.38, 0.38, 0.1, 14);
    this.sharedShadowGeo = new THREE.CircleGeometry(0.65, 16);
    this.sharedShadowMat = new THREE.MeshBasicMaterial({
      map: this.textures.contactShadowMap,
      transparent: true,
      depthWrite: false,
      opacity: 0.45,
    });

    // Build all 17 character rigs
    for (const spec of CHARACTERS) {
      const rig = createCharacterRig(spec, this.textures);
      rig.root.visible = spec.id === this.selectedCharacter;
      rig.shadowDisc.visible = spec.id === this.selectedCharacter;
      this.scene.add(rig.root);
      this.scene.add(rig.shadowDisc);
      this.characterRigs[spec.id] = rig;
    }
    this.activeRig = this.characterRigs[this.selectedCharacter];

    // Build Track Inspector chaser guard
    this.chaserRig = createChaserRig(this.textures);
    this.chaserRig.root.position.set(0, 0, 3.2);
    this.chaserRig.root.visible = false;
    this.chaserRig.shadowDisc.visible = false;
    this.scene.add(this.chaserRig.root);
    this.scene.add(this.chaserRig.shadowDisc);

    // Build breakable intro train prop + flying debris panels for the start animation
    this.introTrainGroup = createTrainMesh(0xdc2626, 0xfacc15, true);
    this.introTrainGroup.position.set(0, 0, -9.4);
    this.introTrainGroup.visible = false;
    this.scene.add(this.introTrainGroup);

    const debrisPalette = [0xdc2626, 0xfacc15, 0xe2e8f0, 0x1e293b, 0xdc2626, 0xf97316, 0x334155, 0xfacc15];
    for (let i = 0; i < debrisPalette.length; i++) {
      const mat = new THREE.MeshStandardMaterial({
        color: debrisPalette[i],
        roughness: 0.42,
        metalness: 0.35,
      });
      const size = i % 2 === 0 ? [0.95, 0.55, 0.35] : [0.65, 0.65, 0.45];
      const mesh = new THREE.Mesh(new THREE.BoxGeometry(size[0], size[1], size[2]), mat);
      mesh.castShadow = true;
      mesh.visible = false;
      this.scene.add(mesh);
      this.introDebris.push({ mesh, vx: 0, vy: 0, vz: 0, rx: 0, ry: 0, active: false });
    }

    // Build Zaki lava villain mesh (hidden until score reaches 2000!)
    this.zakiMesh = createZakiVillainMesh();
    this.zakiMesh.visible = false;
    this.scene.add(this.zakiMesh);

    // Build Umar frost villain mesh (hidden until score reaches 5000!)
    this.umarMesh = createUmarVillainMesh();
    this.umarMesh.visible = false;
    this.scene.add(this.umarMesh);

    this.buildTrackSegments();
    this.populateAmbientWorld();

    // Pooled burst particles
    const pGeo = new THREE.BoxGeometry(0.2, 0.2, 0.2);
    const pMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    this.particleMesh = new THREE.InstancedMesh(pGeo, pMat, PARTICLE_COUNT);
    this.particleMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    this.particleMesh.frustumCulled = false;
    this.scene.add(this.particleMesh);
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      this.particles.push({
        active: false,
        life: 0,
        maxLife: 0.5,
        px: 0,
        py: -100,
        pz: 0,
        vx: 0,
        vy: 0,
        vz: 0,
        scale: 0,
        color: new THREE.Color(0xffffff),
      });
      _mat4.makeTranslation(0, -100, 0);
      this.particleMesh.setMatrixAt(i, _mat4);
      this.particleMesh.setColorAt(i, this.particles[i].color);
    }
    this.particleMesh.instanceMatrix.needsUpdate = true;
    if (this.particleMesh.instanceColor) this.particleMesh.instanceColor.needsUpdate = true;

    // Pooled Snow / Rain weather particles
    const wGeo = new THREE.BoxGeometry(0.08, 0.55, 0.08);
    this.weatherMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.72,
    });
    this.weatherMesh = new THREE.InstancedMesh(wGeo, this.weatherMat, WEATHER_COUNT);
    this.weatherMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    this.weatherMesh.frustumCulled = false;
    this.weatherMesh.visible = false;
    this.scene.add(this.weatherMesh);
    for (let i = 0; i < WEATHER_COUNT; i++) {
      this.weatherDrops.push({
        x: (this.rng() - 0.5) * 30,
        y: this.rng() * 18,
        z: 8 - this.rng() * 58,
        speedY: 4 + this.rng() * 3,
        driftX: (this.rng() - 0.5) * 1.4,
      });
    }

    if (!this.isSoftwareGl) {
      this.renderer.compile(this.scene, this.camera);
    }
  }

  private buildTrackSegments() {
    this.ballastMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: this.textures.ballastMaps[this.selectedMap],
      bumpMap: this.textures.ballastBump,
      bumpScale: 0.14,
      roughness: 0.92,
      metalness: 0.04,
    });
    const railMat = new THREE.MeshStandardMaterial({
      color: 0xb8c2cc,
      roughness: 0.28,
      metalness: 0.88,
    });
    this.platformMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: this.textures.platformMap,
      roughness: 0.84,
      metalness: 0.05,
    });
    this.wallMat = new THREE.MeshStandardMaterial({
      color: 0x9aa3ad,
      roughness: 0.88,
      metalness: 0.08,
    });
    this.outerGroundMat = new THREE.MeshStandardMaterial({
      color: 0x7b8871,
      roughness: 0.95,
      metalness: 0.0,
    });
    const accentPanelColors = [0x0ea5e9, 0xf59e0b, 0x10b981, 0xe11d48];

    const bedGeo = new THREE.PlaneGeometry(10.6, SEG_LENGTH);
    const railGeo = new THREE.BoxGeometry(0.11, 0.12, SEG_LENGTH);
    const platformGeo = new THREE.BoxGeometry(3.2, 0.48, SEG_LENGTH);
    const wallGeo = new THREE.BoxGeometry(0.7, 2.2, SEG_LENGTH);
    const outerGeo = new THREE.PlaneGeometry(60, SEG_LENGTH);

    for (let s = 0; s < SEG_COUNT; s++) {
      const seg = new THREE.Group();
      seg.position.z = 14 - s * SEG_LENGTH;

      const bed = new THREE.Mesh(bedGeo, this.ballastMat);
      bed.rotation.x = -Math.PI / 2;
      bed.receiveShadow = true;
      seg.add(bed);

      for (const side of [-1, 1]) {
        const og = new THREE.Mesh(outerGeo, this.outerGroundMat);
        og.rotation.x = -Math.PI / 2;
        og.position.set(side * 38, -0.04, 0);
        seg.add(og);
      }

      for (const lane of [-1, 0, 1]) {
        const cx = lane * LANE_WIDTH;
        for (const offset of [-0.72, 0.72]) {
          const rail = new THREE.Mesh(railGeo, railMat);
          rail.name = 'trackRail';
          rail.position.set(cx + offset, 0.06, 0);
          rail.receiveShadow = true;
          seg.add(rail);
        }
      }

      for (const side of [-1, 1]) {
        const plat = new THREE.Mesh(platformGeo, this.platformMat);
        plat.position.set(side * 6.9, 0.24, 0);
        plat.receiveShadow = true;
        if (side === -1) plat.rotation.y = Math.PI;
        seg.add(plat);

        const wall = new THREE.Mesh(wallGeo, this.wallMat);
        wall.position.set(side * 8.7, 1.1, 0);
        wall.receiveShadow = true;
        seg.add(wall);

        const panelMat = new THREE.MeshStandardMaterial({
          color: accentPanelColors[(s + (side === 1 ? 1 : 0)) % accentPanelColors.length],
          roughness: 0.55,
          metalness: 0.08,
        });
        const panel = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.15, 7.5), panelMat);
        panel.position.set(side * 8.32, 1.25, -4);
        seg.add(panel);

        const lamp = createLampPost();
        lamp.position.set(side * 7.55, 0.48, 2);
        lamp.rotation.y = side === -1 ? 0 : Math.PI;
        seg.add(lamp);

        const tree = createTreeProp(this.selectedMap);
        tree.name = 'mapTree';
        tree.userData = { side, idx: s };
        tree.position.set(side * 10.2, 0.0, -7);
        const sc = 0.88 + ((s * 3 + (side === 1 ? 2 : 0)) % 5) * 0.08;
        tree.scale.setScalar(sc);
        seg.add(tree);

        for (const bz of [-8, 6]) {
          const bH = 14 + ((s * 7 + (side > 0 ? 11 : 3) + (bz > 0 ? 5 : 0)) % 18);
          const bW = 9 + ((s * 3 + (bz > 0 ? 2 : 0)) % 5);
          const bD = 10;
          const texIdx = Math.abs(s + (side > 0 ? 1 : 0) + (bz > 0 ? 2 : 0)) % this.textures.buildingMaps.length;
          const bMat = new THREE.MeshStandardMaterial({
            color: 0xffffff,
            map: this.textures.buildingMaps[texIdx],
            roughness: 0.72,
            metalness: 0.12,
          });
          const bldg = new THREE.Mesh(new THREE.BoxGeometry(bW, bH, bD), bMat);
          bldg.name = 'cityBuilding';
          bldg.position.set(side * (18.5 + bW * 0.25), bH * 0.5 - 0.1, bz);
          seg.add(bldg);

          const jTree = createTreeProp('jungle');
          jTree.name = 'jungleBackdrop';
          jTree.position.set(side * (14.5 + ((s * 5 + (bz > 0 ? 3 : 0)) % 6)), 0, bz);
          jTree.scale.setScalar(1.95 + ((s * 3 + (side > 0 ? 1 : 0)) % 4) * 0.28);
          jTree.visible = this.selectedMap === 'jungle';
          seg.add(jTree);
        }
      }

      if (s % 2 === 0) {
        const arch = createCatenaryArch();
        arch.name = 'catenaryArch';
        arch.position.z = -10;
        seg.add(arch);
      }

      this.scene.add(seg);
      this.trackSegments.push(seg);
    }
  }

  private applyMapTheme(mapId: MapId) {
    const spec = getMap(mapId);
    this.scene.background = new THREE.Color(spec.fogHex);
    this.scene.fog = new THREE.Fog(spec.fogHex, mapId === 'rain' ? 32 : 40, mapId === 'rain' ? 110 : 130);
    this.skyMat.map = this.textures.skyMaps[mapId];
    this.skyMat.needsUpdate = true;

    this.hemiLight.color.setHex(spec.hemiSkyHex);
    this.hemiLight.groundColor.setHex(spec.hemiGroundHex);
    this.sunLight.color.setHex(spec.sunHex);
    this.sunLight.intensity = spec.sunIntensity;

    this.ballastMat.map = this.textures.ballastMaps[mapId];
    this.ballastMat.roughness = spec.ballastRoughness;
    this.ballastMat.metalness = mapId === 'rain' ? 0.35 : 0.04;
    this.ballastMat.needsUpdate = true;

    this.platformMat.color.setHex(spec.platformTint);
    this.platformMat.roughness = mapId === 'rain' ? 0.36 : 0.84;
    this.wallMat.color.setHex(spec.wallHex);
    this.outerGroundMat.color.setHex(spec.outerGroundHex);

    // Swap weather particle appearance (snow, rain, or glowing golden fireflies in Jungle)
    this.weatherMesh.visible = mapId === 'snow' || mapId === 'rain' || mapId === 'jungle';
    if (mapId === 'snow') {
      this.weatherMat.color.setHex(0xffffff);
      this.weatherMat.opacity = 0.85;
    } else if (mapId === 'rain') {
      this.weatherMat.color.setHex(0xbae6fd);
      this.weatherMat.opacity = 0.58;
    } else if (mapId === 'jungle') {
      this.weatherMat.color.setHex(0xfde047);
      this.weatherMat.opacity = 0.92;
    }

    // Update tree canopies, toggle train rails/arches for Highway, and swap buildings for dense forest on Jungle
    const showRails = mapId !== 'highway';
    const isJungle = mapId === 'jungle';
    for (const seg of this.trackSegments) {
      for (const child of [...seg.children]) {
        if (child.name === 'trackRail' || child.name === 'catenaryArch') {
          child.visible = showRails;
        } else if (child.name === 'cityBuilding') {
          child.visible = !isJungle;
        } else if (child.name === 'jungleBackdrop') {
          child.visible = isJungle;
        } else if (child.name === 'mapTree') {
          const pos = child.position.clone();
          const sc = child.scale.clone();
          seg.remove(child);
          const nextTree = createTreeProp(mapId);
          nextTree.name = 'mapTree';
          nextTree.position.copy(pos);
          nextTree.scale.copy(sc);
          seg.add(nextTree);
        }
      }
    }
  }

  private updateWeather(dt: number) {
    if (this.selectedMap === 'city' || this.selectedMap === 'highway' || !this.weatherMesh.visible) return;
    const isRain = this.selectedMap === 'rain';
    const isJungle = this.selectedMap === 'jungle';
    const fallMult = isRain ? 4.4 : 1.0;

    for (let i = 0; i < WEATHER_COUNT; i++) {
      const w = this.weatherDrops[i];
      if (isJungle) {
        // Gentle glowing fireflies drifting through the emerald jungle canopy
        w.y += Math.sin(this.runTimeAll * 1.8 + i * 1.7) * 0.65 * dt;
        w.x += Math.cos(this.runTimeAll * 1.1 + i * 2.1) * 0.85 * dt;
        w.z += (this.phase === 'playing' ? this.speed * 0.35 : 0) * dt;
        if (w.z > 12 || w.y < 0.4 || w.y > 11) {
          w.y = 0.8 + this.rng() * 7.5;
          w.x = (this.rng() - 0.5) * 26;
          w.z = 8 - this.rng() * 54;
        }
        const pulse = 0.72 + Math.sin(this.runTimeAll * 5.2 + i) * 0.4;
        _pos.set(w.x, w.y, w.z);
        _euler.set(0, 0, 0);
        _quat.setFromEuler(_euler);
        _scl.set(0.55 * pulse, 0.22 * pulse, 0.55 * pulse);
        _mat4.compose(_pos, _quat, _scl);
        this.weatherMesh.setMatrixAt(i, _mat4);
        continue;
      }

      w.y -= w.speedY * fallMult * dt;
      w.x += (isRain ? -1.8 : Math.sin(this.runTimeAll * 1.4 + i) * 0.9) * dt;
      w.z += (this.phase === 'playing' ? this.speed * 0.35 : 0) * dt;

      if (w.y < 0 || w.z > 12) {
        w.y = 14 + this.rng() * 8;
        w.x = (this.rng() - 0.5) * 28;
        w.z = 8 - this.rng() * 54;
      }

      _pos.set(w.x, w.y, w.z);
      _euler.set(0, 0, isRain ? 0.14 : this.runTimeAll + i);
      _quat.setFromEuler(_euler);
      if (isRain) {
        _scl.set(0.42, 2.2, 0.42);
      } else {
        _scl.set(1.5, 0.28, 1.5);
      }
      _mat4.compose(_pos, _quat, _scl);
      this.weatherMesh.setMatrixAt(i, _mat4);
    }
    this.weatherMesh.instanceMatrix.needsUpdate = true;
  }

  private populateAmbientWorld() {
    this.clearDynamicEntities();
    this.spawnZ = this.phase === 'playing' ? -34 : -18;
    this.chunkIndex = 0;
    this.chunksSincePurple = 0;
    while (this.spawnZ > -140) {
      this.spawnNextChunk();
    }
  }

  private clearDynamicEntities() {
    for (const o of this.obstacles) {
      this.scene.remove(o.mesh);
      this.scene.remove(o.shadow);
    }
    this.obstacles = [];
    for (const c of this.coins) {
      this.scene.remove(c.mesh);
      this.scene.remove(c.shadow);
    }
    this.coins = [];
  }

  private spawnNextChunk() {
    const needsPurple = this.chunksSincePurple >= 1 && this.sim.purpleCoins < 3;
    const pattern = buildChunkPattern(
      this.chunkIndex,
      this.elapsedRunSec,
      this.rng,
      needsPurple,
      shouldSpawnUmarIceWall(this.sim),
      shouldSpawnZakiMagmaWall(this.sim)
    );
    if (pattern.villainWall === 'ice') {
      recordUmarIceWallSpawned(this.sim);
    } else if (pattern.villainWall === 'magma') {
      recordZakiMagmaWallSpawned(this.sim);
    }

    let spawnedPurple = false;
    let chunkHasRamp = false;
    const isHighway = this.selectedMap === 'highway';
    for (const spec of pattern.obstacles) {
      const dims = getObstacleDimensions(spec.kind, isHighway);
      const hasRamp =
        spec.kind === 'train_static' && !chunkHasRamp && this.rng() < 0.38;
      if (hasRamp) chunkHasRamp = true;
      const rampLength = hasRamp ? getObstacleRampLength(spec.kind, isHighway) : 0;
      const x = laneToX(spec.lane);
      const z = this.spawnZ + spec.zOffset;

      let mesh: THREE.Group;
      if (spec.kind === 'low_barrier') {
        mesh = createLowBarrierMesh(this.textures);
      } else if (spec.kind === 'high_barrier') {
        mesh = createHighBarrierMesh(this.textures);
      } else if (spec.kind === 'ice_wall') {
        mesh = createIceWallMesh();
      } else if (spec.kind === 'magma_wall') {
        mesh = createMagmaWallMesh();
      } else if (isHighway) {
        const [col, stripe] = CAR_LIVERIES[Math.floor(this.rng() * CAR_LIVERIES.length)];
        mesh = createHighwayCarMesh(col, stripe, spec.kind === 'train_moving', hasRamp);
      } else {
        const [col, stripe] = TRAIN_LIVERIES[Math.floor(this.rng() * TRAIN_LIVERIES.length)];
        mesh = createTrainMesh(col, stripe, spec.kind === 'train_moving', hasRamp);
      }
      mesh.position.set(x, 0, z);
      this.scene.add(mesh);

      const shadow = new THREE.Mesh(this.sharedShadowGeo, this.sharedShadowMat);
      shadow.rotation.x = -Math.PI / 2;
      shadow.scale.set(dims.width * 0.9, dims.depth * 0.85 + rampLength * 0.72, 1);
      shadow.position.set(x, 0.025, z + rampLength * 0.42);
      this.scene.add(shadow);

      this.obstacles.push({
        data: {
          id: this.nextEntityId++,
          kind: spec.kind,
          lane: spec.lane,
          x,
          z,
          width: dims.width,
          height: dims.height,
          depth: dims.depth,
          bottomY: dims.bottomY,
          speed: dims.movingSpeed,
          smashed: false,
          rampLength,
        },
        mesh,
        shadow,
      });

      // Guide players up the ramp with a clean line of gold coins
      if (rampLength > 0) {
        const frontZ = z + dims.depth * 0.5;
        for (const t of [0.28, 0.64, 0.98]) {
          const cz = frontZ + (1 - t) * rampLength;
          const cy = t * dims.height + 0.95;
          const cMesh = createGoldCoinMesh(this.sharedCoinDiscGeo);
          cMesh.position.set(x, cy, cz);
          this.scene.add(cMesh);
          const cShadow = new THREE.Mesh(this.sharedShadowGeo, this.sharedShadowMat);
          cShadow.rotation.x = -Math.PI / 2;
          cShadow.scale.setScalar(0.5);
          cShadow.position.set(x, 0.028, cz);
          this.scene.add(cShadow);
          this.coins.push({
            data: { id: this.nextEntityId++, kind: 'gold', lane: spec.lane, x, y: cy, z: cz, collected: false },
            mesh: cMesh,
            shadow: cShadow,
            baseY: cy,
          });
        }
      }
    }

    for (const cSpec of pattern.coins) {
      const x = laneToX(cSpec.lane);
      const z = this.spawnZ + cSpec.zOffset;
      if (cSpec.kind === 'purple') spawnedPurple = true;

      let mesh: THREE.Group;
      if (cSpec.kind === 'purple') {
        mesh = createPurpleCoinMesh();
      } else if (cSpec.kind === 'fire') {
        mesh = createFireOrbMesh();
      } else if (cSpec.kind === 'water') {
        mesh = createWaterOrbMesh();
      } else {
        mesh = createGoldCoinMesh(this.sharedCoinDiscGeo);
      }
      mesh.position.set(x, cSpec.y, z);
      this.scene.add(mesh);

      const shadow = new THREE.Mesh(this.sharedShadowGeo, this.sharedShadowMat);
      shadow.rotation.x = -Math.PI / 2;
      const shScale = cSpec.kind === 'gold' ? 0.52 : 0.88;
      shadow.scale.setScalar(shScale);
      shadow.position.set(x, 0.028, z);
      this.scene.add(shadow);

      this.coins.push({
        data: {
          id: this.nextEntityId++,
          kind: cSpec.kind,
          lane: cSpec.lane,
          x,
          y: cSpec.y,
          z,
          collected: false,
        },
        mesh,
        shadow,
        baseY: cSpec.y,
      });
    }

    this.chunksSincePurple = spawnedPurple ? 0 : this.chunksSincePurple + 1;
    this.spawnZ -= pattern.length;
    this.chunkIndex += 1;
  }

  private spawnBurst(x: number, y: number, z: number, colorHex: number, count: number, speed = 7) {
    for (let i = 0; i < count; i++) {
      const p = this.particles[this.particleCursor];
      this.particleCursor = (this.particleCursor + 1) % PARTICLE_COUNT;
      p.active = true;
      p.life = 0;
      p.maxLife = 0.28 + this.rng() * 0.34;
      p.px = x + (this.rng() - 0.5) * 0.4;
      p.py = y + (this.rng() - 0.5) * 0.3;
      p.pz = z + (this.rng() - 0.5) * 0.4;
      const ang = this.rng() * Math.PI * 2;
      const spd = speed * (0.45 + this.rng() * 0.85);
      p.vx = Math.cos(ang) * spd;
      p.vy = 2.5 + this.rng() * spd * 0.9;
      p.vz = Math.sin(ang) * spd;
      p.scale = 0.6 + this.rng() * 0.85;
      p.color.setHex(colorHex);
      this.particleMesh.setColorAt(
        (this.particleCursor + PARTICLE_COUNT - 1) % PARTICLE_COUNT,
        p.color
      );
    }
    if (this.particleMesh.instanceColor) {
      this.particleMesh.instanceColor.needsUpdate = true;
    }
  }

  public selectCharacter(id: CharacterId) {
    this.selectedCharacter = id;
    for (const c of CHARACTERS) {
      const rig = this.characterRigs[c.id];
      const active = c.id === id;
      rig.root.visible = active;
      rig.shadowDisc.visible = active;
    }
    this.activeRig = this.characterRigs[id];
    applySkinToRig(this.activeRig, this.selectedSkin);
    if (this.phase === 'title') {
      this.sim = createInitialPlayerState(id);
      this.activeRig.root.position.set(0, 0, 0);
      this.activeRig.root.rotation.set(0, 0, 0);
      this.activeRig.shadowDisc.position.set(0, 0.035, 0);
      this.activeRig.abilityGroup.visible = false;
      this.activeRig.materialsToFade.forEach((m) => (m.opacity = 1));
    }
    soundEngine.unlock();
    if (getCharacter(id).abilityId === 'fart_man') {
      soundEngine.playFartBurst(1.05, 0.24);
      if (this.phase === 'title') {
        this.spawnBurst(0, 0.85, 0.45, 0x84cc16, 12, 6);
      }
    } else {
      soundEngine.playClick();
    }
    if (this.unlockedIds.has(id)) {
      this.persistProgress(true);
    }
    this.syncBodyState();
    this.emitHud(true);
  }

  public getProgressData(): PlayerProgressData {
    const safeChar = this.unlockedIds.has(this.selectedCharacter)
      ? this.selectedCharacter
      : 'ammar';
    const safeSkin: SkinId = this.unlockedSkins.has(this.selectedSkin)
      ? this.selectedSkin
      : 'default';
    return sanitizeProgress({
      bestScore: this.bestScore,
      totalCoins: this.totalCoins,
      unlockedIds: Array.from(this.unlockedIds),
      unlockedSkins: Array.from(this.unlockedSkins),
      unlockedBundles: Array.from(this.unlockedBundles),
      selectedCharacter: safeChar,
      selectedSkin: safeSkin,
      selectedMap: this.selectedMap,
      totalDistance: Math.floor(this.totalDistance),
      totalGemsCollected: Math.floor(this.totalGemsCollected),
      totalGoldCollected: Math.floor(this.totalGoldCollected),
      totalRuns: Math.floor(this.totalRuns),
      claimedAchievements: Array.from(this.claimedAchievements),
      schemaVersion: SAVE_SCHEMA_VERSION,
    });
  }

  public applyExternalProgress(data: PlayerProgressData) {
    const clean = sanitizeProgress(data);
    this.bestScore = Math.max(this.bestScore, clean.bestScore);
    this.totalCoins = clean.totalCoins;
    this.unlockedIds = new Set<CharacterId>([...FREE_CHARACTER_IDS, ...clean.unlockedIds]);
    this.unlockedBundles = new Set<BundleId>(clean.unlockedBundles);
    this.unlockedSkins = new Set<SkinId>(['default', ...clean.unlockedSkins]);
    this.totalDistance = Math.max(this.totalDistance, clean.totalDistance);
    this.totalGemsCollected = Math.max(this.totalGemsCollected, clean.totalGemsCollected);
    this.totalGoldCollected = Math.max(this.totalGoldCollected, clean.totalGoldCollected);
    this.totalRuns = Math.max(this.totalRuns, clean.totalRuns);
    this.claimedAchievements = new Set<AchievementId>([
      ...this.claimedAchievements,
      ...clean.claimedAchievements,
    ]);

    if (this.phase === 'title') {
      this.selectedMap = clean.selectedMap;
      this.applyMapTheme(this.selectedMap);
      this.selectedCharacter = this.unlockedIds.has(clean.selectedCharacter)
        ? clean.selectedCharacter
        : 'ammar';
      this.selectedSkin = this.unlockedSkins.has(clean.selectedSkin)
        ? clean.selectedSkin
        : 'default';
      for (const c of CHARACTERS) {
        const rig = this.characterRigs[c.id];
        const active = c.id === this.selectedCharacter;
        rig.root.visible = active;
        rig.shadowDisc.visible = active;
      }
      this.activeRig = this.characterRigs[this.selectedCharacter];
      applySkinToRig(this.activeRig, this.selectedSkin);
      this.sim = createInitialPlayerState(this.selectedCharacter);
    }

    writeLocalProgress(this.getProgressData());
    this.syncBodyState();
    this.emitHud(true);
  }

  public selectSkin(id: SkinId) {
    if (!this.unlockedSkins.has(id)) return;
    this.selectedSkin = id;
    applySkinToRig(this.activeRig, id);
    soundEngine.unlock();
    soundEngine.playClick();
    this.persistProgress(true);
    this.syncBodyState();
    this.emitHud(true);
  }

  public buySkin(id: SkinId): boolean {
    if (!canBuySkin(id, this.unlockedSkins, this.totalCoins)) return false;
    const spec = getSkin(id);
    this.totalCoins -= spec.priceCoins;
    this.unlockedSkins.add(id);
    this.selectedSkin = id;
    applySkinToRig(this.activeRig, id);
    this.persistProgress(true);
    soundEngine.unlock();
    soundEngine.playUnlock();
    this.spawnBurst(0, 1.3, 0, spec.accentNum, 26, 9);
    this.syncBodyState();
    this.emitHud(true);
    return true;
  }

  public buyBundle(id: BundleId): boolean {
    if (!canBuyBundle(id, this.unlockedBundles, this.totalCoins)) return false;
    const spec = getBundle(id);
    this.totalCoins -= spec.priceCoins;
    this.unlockedBundles.add(id);
    for (const sid of spec.skinIds) {
      this.unlockedSkins.add(sid);
    }
    this.selectedSkin = spec.skinIds[0];
    applySkinToRig(this.activeRig, this.selectedSkin);
    this.persistProgress(true);
    soundEngine.unlock();
    soundEngine.playUnlock();
    this.spawnBurst(0, 1.4, 0, getSkin(this.selectedSkin).accentNum, 32, 10);
    this.syncBodyState();
    this.emitHud(true);
    return true;
  }

  private persistProgress(notifyCloud = true) {
    const data = this.getProgressData();
    writeLocalProgress(data);
    if (notifyCloud) {
      this.onProgressChange?.(data);
    }
  }

  private getAchievementStats() {
    return {
      bestScore: this.bestScore,
      totalDistance: this.totalDistance,
      totalGemsCollected: this.totalGemsCollected,
      totalGoldCollected: this.totalGoldCollected,
      totalRuns: this.totalRuns,
    };
  }

  public claimAchievement(id: AchievementId): boolean {
    if (!canClaimAchievement(id, this.getAchievementStats(), this.claimedAchievements)) {
      return false;
    }
    const spec = ACHIEVEMENT_MAP[id];
    this.claimedAchievements.add(id);
    this.totalCoins += spec.rewardCoins;
    this.persistProgress(true);
    soundEngine.unlock();
    soundEngine.playUnlock();
    this.spawnBurst(0, 1.4, 0, 0xfacc15, 26, 9);
    this.syncBodyState();
    this.emitHud(true);
    return true;
  }

  public claimAllAchievements(): number {
    const stats = this.getAchievementStats();
    let totalAwarded = 0;
    for (const spec of ACHIEVEMENTS) {
      if (canClaimAchievement(spec.id, stats, this.claimedAchievements)) {
        this.claimedAchievements.add(spec.id);
        this.totalCoins += spec.rewardCoins;
        totalAwarded += spec.rewardCoins;
      }
    }
    if (totalAwarded > 0) {
      this.persistProgress(true);
      soundEngine.unlock();
      soundEngine.playUnlock();
      this.spawnBurst(0, 1.5, 0, 0xfacc15, 34, 11);
      this.syncBodyState();
      this.emitHud(true);
    }
    return totalAwarded;
  }

  private bankRunCoinsIfNeeded(notifyCloud = true) {
    if (this.runCoinsBanked) return;
    let dirty = false;
    if (this.sim.goldCoins > 0) {
      this.totalCoins += this.sim.goldCoins;
      this.totalGoldCollected += this.sim.goldCoins;
      dirty = true;
    }
    if (!this.isSeededRun) {
      const distEarned = Math.floor(this.sim.distance);
      if (distEarned > 0) {
        this.totalDistance += distEarned;
        dirty = true;
      }
      if (this.runPurpleGems > 0) {
        this.totalGemsCollected += this.runPurpleGems;
        dirty = true;
      }
      if (distEarned >= 5 || !this.sim.alive) {
        this.totalRuns += 1;
        dirty = true;
      }
    }
    if (dirty) {
      this.persistProgress(notifyCloud);
    }
    this.runCoinsBanked = true;
  }

  public unlockCharacter(id: CharacterId): boolean {
    if (!canUnlockCharacter(id, this.unlockedIds, this.totalCoins)) return false;
    const spec = getCharacter(id);
    this.totalCoins -= spec.priceCoins;
    this.unlockedIds.add(id);
    this.persistProgress(true);
    soundEngine.unlock();
    soundEngine.playUnlock();
    this.spawnBurst(0, 1.3, 0, spec.accentNum, 24, 8);
    this.syncBodyState();
    this.emitHud(true);
    return true;
  }

  public selectMap(id: MapId) {
    this.selectedMap = id;
    this.applyMapTheme(id);
    if (this.phase === 'title') {
      this.populateAmbientWorld();
    }
    soundEngine.unlock();
    soundEngine.playClick();
    this.persistProgress(true);
    this.syncBodyState();
    this.emitHud(true);
  }

  public startRun(fromUserGesture = true) {
    if (!this.unlockedIds.has(this.selectedCharacter)) {
      if (fromUserGesture) {
        soundEngine.unlock();
        soundEngine.playClick();
      }
      return;
    }

    if (this.phase === 'playing' || this.phase === 'paused') {
      this.bankRunCoinsIfNeeded();
    }

    if (fromUserGesture) {
      soundEngine.unlock();
      soundEngine.playStartDialogue(this.selectedCharacter);
    }
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }

    this.phase = 'playing';
    this.runCoinsBanked = false;
    this.runPurpleGems = 0;
    this.pendingGameOver = false;
    this.deathDelayTimer = 0;
    this.pappuTeleportTimer = 0;
    this.currentSupportY = 0;
    this.hitstopTimer = 0;
    this.trauma = 0;
    this.koTopple = 0;
    this.introTimer = 3.2;
    this.introTrainBroken = false;
    this.introWhistlePlayed = false;
    this.arrestElapsed = 0;
    this.arrestGrabBurstPlayed = false;
    this.zakiBannerTimer = 0;
    this.zakiRetreatBannerTimer = 0;
    this.zakiRetreatTimer = 0;
    this.umarBannerTimer = 0;
    this.umarRetreatBannerTimer = 0;
    this.umarRetreatTimer = 0;
    this.bundleBannerTimer = 0;
    this.bundleBannerTitle = '';
    this.bundleBannerSub = '';
    this.isSeededRun = false;
    this.crashReason = '';
    this.elapsedRunSec = 0;
    this.speed = getTargetSpeed(0, this.selectedCharacter, false, 0);
    this.gaitPhase = 0;
    this.squashX = 0.86;
    this.squashY = 1.2;

    this.sim = createInitialPlayerState(this.selectedCharacter);
    const params = new URLSearchParams(window.location.search);
    const scoreParam = params.get('score');
    if (scoreParam !== null && /^\d+$/.test(scoreParam)) {
      const startScore = Math.min(99999, Math.max(0, Number(scoreParam)));
      if (startScore > 0) {
        this.sim.score = startScore;
        this.isSeededRun = true;
        if (startScore >= 5000) {
          this.sim.zakiRetreated = true;
        }
      }
    }
    this.zakiMesh.visible = false;
    this.umarMesh.visible = false;
    this.seed = (Date.now() & 0xffffff) || 1337;
    this.populateAmbientWorld();

    // Place parked breakable train right in front of the player for the opening smash animation
    this.introTrainGroup.position.set(0, 0, -9.4);
    this.introTrainGroup.rotation.set(0, 0, 0);
    this.introTrainGroup.visible = true;
    for (const d of this.introDebris) {
      d.active = false;
      d.mesh.visible = false;
    }

    this.activeRig.root.position.set(0, 0, 0);
    this.activeRig.root.rotation.set(0, 0, 0);
    this.activeRig.bodyPivot.rotation.set(0, 0, 0);
    this.activeRig.bodyPivot.scale.set(1, 1, 1);
    this.activeRig.abilityGroup.visible = false;
    this.activeRig.materialsToFade.forEach((m) => (m.opacity = 1));
    this.spawnBurst(0, 0.4, 0, 0xfef3c7, 14, 6);

    // Police officer starts slightly back-right watching, then sprints in furiously when the train breaks!
    this.chaserX = 1.6;
    this.chaserZ = 2.6;
    this.chaserRig.root.position.set(this.chaserX, 0, this.chaserZ);
    this.chaserRig.root.rotation.set(0, 0, 0);
    this.chaserRig.bodyPivot.rotation.set(0, 0, 0);
    this.chaserRig.root.visible = true;
    this.chaserRig.shadowDisc.position.set(this.chaserX, 0.03, this.chaserZ);
    this.chaserRig.shadowDisc.visible = true;

    this.camera.position.set(2.9, 3.6, 8.6);
    _camCurrentLook.set(0.2, 1.4, -3.2);
    this.camera.lookAt(_camCurrentLook);
    this.camera.fov = 62;
    this.camera.updateProjectionMatrix();

    // Immediately pose and draw Frame 0 with intro train & police officer visible
    this.updateActiveCharacterVisuals(0.016, 0);
    this.updateChaserVisuals(0.016);
    this.renderer.render(this.scene, this.camera);

    this.syncBodyState();
    this.emitHud(true);
  }

  public returnToTitle() {
    this.bankRunCoinsIfNeeded();
    soundEngine.playClick();
    this.phase = 'title';
    this.pendingGameOver = false;
    this.introTimer = 0;
    this.introTrainBroken = false;
    this.introWhistlePlayed = false;
    this.introTrainGroup.visible = false;
    for (const d of this.introDebris) {
      d.active = false;
      d.mesh.visible = false;
    }
    this.arrestElapsed = 0;
    this.arrestGrabBurstPlayed = false;
    this.koTopple = 0;
    this.zakiBannerTimer = 0;
    this.zakiRetreatBannerTimer = 0;
    this.zakiRetreatTimer = 0;
    this.umarBannerTimer = 0;
    this.umarRetreatBannerTimer = 0;
    this.umarRetreatTimer = 0;
    this.isSeededRun = false;
    this.zakiMesh.visible = false;
    this.umarMesh.visible = false;
    this.chaserRig.root.rotation.set(0, 0, 0);
    this.chaserRig.bodyPivot.rotation.set(0, 0, 0);
    this.chaserRig.root.visible = false;
    this.chaserRig.shadowDisc.visible = false;
    this.sim = createInitialPlayerState(this.selectedCharacter);
    this.activeRig.root.position.set(0, 0, 0);
    this.activeRig.root.rotation.set(0, 0, 0);
    this.activeRig.bodyPivot.rotation.set(0, 0, 0);
    this.activeRig.bodyPivot.scale.set(1, 1, 1);
    this.activeRig.abilityGroup.visible = false;
    this.activeRig.materialsToFade.forEach((m) => (m.opacity = 1));
    this.populateAmbientWorld();
    this.syncBodyState();
    this.emitHud(true);
  }

  public togglePause() {
    if (this.phase === 'playing' && !this.pendingGameOver) {
      this.phase = 'paused';
      this.syncBodyState();
      this.emitHud(true);
    } else if (this.phase === 'paused') {
      this.phase = 'playing';
      this.lastTimeMs = performance.now();
      this.syncBodyState();
      this.emitHud(true);
    }
  }

  public toggleMute(): boolean {
    soundEngine.unlock();
    const muted = soundEngine.toggleMute();
    this.emitHud(true);
    return muted;
  }

  private executePappuForwardTeleport() {
    this.spawnBurst(this.sim.x, this.sim.y + 1.15, this.sim.z, 0x38bdf8, 18, 11);
    this.spawnBurst(this.sim.x, this.sim.y + 1.15, this.sim.z, 0xa855f7, 14, 9);
    const warp = PAPPU_TELEPORT_DIST;
    this.sim.distance += warp;
    this.sim.score += warp * 1.0;
    for (const seg of this.trackSegments) {
      seg.position.z += warp;
      while (seg.position.z > 28) {
        seg.position.z -= SEG_COUNT * SEG_LENGTH;
      }
    }
    this.spawnZ += warp;
    for (const ob of this.obstacles) {
      ob.data.z += warp;
      ob.mesh.position.z = ob.data.z;
      ob.shadow.position.z = ob.data.z;
      if (!ob.data.smashed && ob.data.z > this.sim.z - 28 && ob.data.z < this.sim.z + 10) {
        ob.data.smashed = true;
        ob.mesh.visible = false;
        ob.shadow.visible = false;
        this.sim.smashedCount += 1;
        this.sim.score += 120;
      }
    }
    for (let i = this.coins.length - 1; i >= 0; i--) {
      const co = this.coins[i];
      const oldZ = co.data.z;
      co.data.z += warp;
      co.mesh.position.z = co.data.z;
      if (!co.data.collected && oldZ < this.sim.z + 2 && co.data.z >= this.sim.z - 2) {
        co.data.collected = true;
        co.mesh.visible = false;
        co.shadow.visible = false;
        collectCoin(this.sim, co.data.kind);
        if (co.data.kind === 'gold') {
          this.spawnBurst(this.sim.x, this.sim.y + 1.2, this.sim.z, 0xfacc15, 3, 5);
        } else if (co.data.kind === 'purple') {
          this.spawnBurst(this.sim.x, this.sim.y + 1.2, this.sim.z, 0xc084fc, 8, 7);
        }
        this.scene.remove(co.mesh);
        this.scene.remove(co.shadow);
        this.coins.splice(i, 1);
      }
    }
    while (this.spawnZ > -136) {
      this.spawnNextChunk();
    }
    this.spawnBurst(this.sim.x, this.sim.y + 1.25, this.sim.z - 1.5, 0xfacc15, 16, 10);
    soundEngine.playTeleport();
    this.trauma = Math.min(1, this.trauma + 0.3);
    this.squashX = 0.72;
    this.squashY = 1.32;
  }

  public triggerAbility() {
    if (this.phase !== 'playing' || this.pendingGameOver) return;
    soundEngine.unlock();
    if (tryActivateAbility(this.sim)) {
      const spec = getCharacter(this.sim.characterId);
      soundEngine.playAbility(spec.abilityId);
      soundEngine.playAbilityDialogue();
      this.spawnBurst(this.sim.x, this.sim.y + 1.2, this.sim.z, spec.accentNum, 22, 9);
      if (spec.abilityId === 'pappu_og') {
        this.pappuTeleportTimer = PAPPU_TELEPORT_INTERVAL_SEC;
        this.executePappuForwardTeleport();
      }
      if (spec.abilityId === 'fart_man') {
        this.fartTootTimer = 1.05;
        soundEngine.playFartBurst(0.95);
        this.spawnBurst(this.sim.x, this.sim.y + 0.72, this.sim.z + 0.9, 0x84cc16, 26, 11);
        this.spawnBurst(this.sim.x, this.sim.y + 0.72, this.sim.z + 1.1, 0x4d7c0f, 16, 9);
      }
      this.trauma = Math.min(1, this.trauma + 0.35);
      this.squashX = 0.85;
      this.squashY = 1.22;
      this.syncBodyState();
      this.emitHud(true);
    }
  }

  public inputLane(delta: -1 | 1) {
    if (this.phase !== 'playing' || this.pendingGameOver) return;
    const next = clampLane(this.sim.lane + delta);
    if (next !== this.sim.lane) {
      const isPappuTp =
        this.sim.abilityActive && getCharacter(this.sim.characterId).abilityId === 'pappu_og';
      const oldX = this.sim.x;
      this.sim.lane = next;
      soundEngine.unlock();
      if (isPappuTp) {
        this.sim.x = laneToX(next);
        this.spawnBurst(oldX, this.sim.y + 1.1, this.sim.z, 0xa855f7, 14, 9);
        this.spawnBurst(this.sim.x, this.sim.y + 1.1, this.sim.z, 0x38bdf8, 16, 9);
        soundEngine.playTeleport();
        this.squashX = 0.72;
        this.squashY = 1.28;
      } else {
        soundEngine.playLaneShift();
        this.squashX = 1.12;
        this.squashY = 0.92;
      }
    }
  }

  public inputJump() {
    if (this.phase !== 'playing' || this.pendingGameOver) return;
    soundEngine.unlock();
    this.sim.jumpBufferTimer = JUMP_BUFFER_SEC;
  }

  public inputRoll() {
    if (this.phase !== 'playing' || this.pendingGameOver) return;
    soundEngine.unlock();
    this.sim.rollBufferTimer = ROLL_BUFFER_SEC;
  }

  private bindEvents() {
    window.addEventListener('keydown', this.handleKeyDown, { passive: false });
    window.addEventListener('blur', this.handleBlur);
    document.addEventListener('visibilitychange', this.handleVisibility);

    const dom = this.renderer.domElement;
    dom.addEventListener('pointerdown', this.handlePointerDown);
    dom.addEventListener('pointerup', this.handlePointerUp);

    this.resizeObserver = new ResizeObserver(() => this.handleResize());
    this.resizeObserver.observe(this.mount);
    window.addEventListener('resize', this.handleResize);
  }

  private handleBlur = () => {
    this.sim.jumpBufferTimer = 0;
    this.sim.rollBufferTimer = 0;
  };

  private handleVisibility = () => {
    if (document.hidden) {
      this.lastTimeMs = performance.now();
    }
  };

  private handleResize = () => {
    if (this.disposed) return;
    const w = this.mount.clientWidth || window.innerWidth;
    const h = this.mount.clientHeight || window.innerHeight;
    if (w <= 0 || h <= 0) return;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
  };

  private handleKeyDown = (e: KeyboardEvent) => {
    const key = e.key;
    const lower = key.toLowerCase();

    if (
      key === 'ArrowLeft' ||
      key === 'ArrowRight' ||
      key === 'ArrowUp' ||
      key === 'ArrowDown' ||
      key === ' '
    ) {
      e.preventDefault();
    }

    if (lower === 'm') {
      this.toggleMute();
      return;
    }

    if (this.phase === 'title') {
      if (key === 'Enter' || key === ' ') {
        this.startRun();
      } else if (key === 'ArrowLeft' || lower === 'a') {
        const idx = CHARACTERS.findIndex((c) => c.id === this.selectedCharacter);
        this.selectCharacter(CHARACTERS[(idx + CHARACTERS.length - 1) % CHARACTERS.length].id);
      } else if (key === 'ArrowRight' || lower === 'd') {
        const idx = CHARACTERS.findIndex((c) => c.id === this.selectedCharacter);
        this.selectCharacter(CHARACTERS[(idx + 1) % CHARACTERS.length].id);
      }
      return;
    }

    if (this.phase === 'gameover') {
      if (key === 'Enter' || key === ' ') {
        this.startRun();
      }
      return;
    }

    if (key === 'Escape' || lower === 'p') {
      this.togglePause();
      return;
    }

    if (this.phase !== 'playing') return;

    if (key === 'ArrowLeft' || lower === 'a') this.inputLane(-1);
    else if (key === 'ArrowRight' || lower === 'd') this.inputLane(1);
    else if (key === 'ArrowUp' || lower === 'w' || key === ' ') this.inputJump();
    else if (key === 'ArrowDown' || lower === 's') this.inputRoll();
    else if (lower === 'r') this.startRun();
  };

  private handlePointerDown = (e: PointerEvent) => {
    soundEngine.unlock();
    this.touchStartX = e.clientX;
    this.touchStartY = e.clientY;
  };

  private handlePointerUp = (e: PointerEvent) => {
    if (this.phase !== 'playing') return;
    const dx = e.clientX - this.touchStartX;
    const dy = e.clientY - this.touchStartY;
    const absX = Math.abs(dx);
    const absY = Math.abs(dy);
    if (Math.max(absX, absY) < 24) {
      // Double-tap ONLY triggers ability once 3 purple gems are collected
      const now = performance.now();
      if (now - this.lastTapTime < 420) {
        this.lastTapTime = 0;
        this.triggerAbility();
      } else {
        this.lastTapTime = now;
      }
      return;
    }
    this.lastTapTime = 0;
    if (absX > absY) this.inputLane(dx > 0 ? 1 : -1);
    else if (dy < 0) this.inputJump();
    else this.inputRoll();
  };

  private afterDraw(cb: () => void) {
    const gl = this.renderer.getContext() as WebGL2RenderingContext;
    const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    const poll = () => {
      if (this.disposed) return;
      const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
      if (state === gl.UNSIGNALED) {
        this.frameId = window.setTimeout(poll, 5);
      } else {
        if (sync) gl.deleteSync(sync);
        this.frameId = window.setTimeout(cb, 80);
      }
    };
    this.frameId = window.setTimeout(poll, 5);
  }

  private loop = () => {
    if (this.disposed) return;

    const now = performance.now();
    const rawDt = (now - this.lastTimeMs) / 1000;
    this.lastTimeMs = now;
    const dt = Math.min(Math.max(rawDt, 0.001), 0.05);

    this.runTimeAll += dt;

    if (this.phase === 'title') {
      this.updateTitleScene(dt);
    } else if (this.phase === 'playing') {
      this.updatePlaying(dt);
    }

    this.updateWeather(dt);
    this.updateParticles(dt);
    this.renderer.render(this.scene, this.camera);

    if (now - this.lastHudEmitMs > 80) {
      this.emitHud(false);
    }

    if (this.isSoftwareGl) {
      this.afterDraw(this.loop);
    } else {
      this.frameId = requestAnimationFrame(this.loop);
    }
  };

  private updateTitleScene(dt: number) {
    const t = this.runTimeAll;
    const isNarrow = (this.mount.clientWidth || window.innerWidth) < 640;
    const targetCamX = isNarrow ? Math.sin(t * 0.45) * 0.4 + 0.35 : Math.sin(t * 0.45) * 0.75 + 0.8;
    const targetCamY = isNarrow ? 1.95 : 1.85;
    const targetCamZ = isNarrow ? 7.6 : 6.45;
    _camTargetPos.set(targetCamX, targetCamY + Math.sin(t * 0.65) * 0.08, targetCamZ);
    // Aim slightly lower so the full character stands comfortably above the bottom roster
    _camTargetLook.set(isNarrow ? 0.0 : -0.15, isNarrow ? 0.15 : 0.25, -2.5);
    this.camera.position.lerp(_camTargetPos, 1 - Math.exp(-4 * dt));
    _camCurrentLook.lerp(_camTargetLook, 1 - Math.exp(-4 * dt));
    this.camera.lookAt(_camCurrentLook);

    this.activeRig.root.position.set(0, 0, 0);
    this.activeRig.root.rotation.y = Math.PI + Math.sin(t * 0.7) * 0.18;
    this.activeRig.shadowDisc.position.set(0, 0.035, 0);
    this.activeRig.shadowDisc.scale.setScalar(1.05);
    const bob = Math.abs(Math.sin(t * 4.2)) * 0.08;
    this.activeRig.bodyPivot.position.y = bob;
    this.activeRig.leftLeg.rotation.x = Math.sin(t * 4.2) * 0.28;
    this.activeRig.rightLeg.rotation.x = -Math.sin(t * 4.2) * 0.28;
    this.activeRig.leftArm.rotation.x = -Math.sin(t * 4.2) * 0.3;
    this.activeRig.rightArm.rotation.x = Math.sin(t * 4.2) * 0.3;

    for (const c of this.coins) {
      c.mesh.rotation.y += dt * (c.data.kind === 'purple' ? 2.6 : 2.1);
      c.mesh.position.y = c.baseY + Math.sin(t * 3 + c.data.id) * 0.12;
      const halo = c.mesh.getObjectByName('purpleHalo');
      if (halo) halo.rotation.x = t * 2.2;
    }
  }

  private updatePlaying(dt: number) {
    this.trauma = Math.max(0, this.trauma - dt * 1.9);
    if (this.bundleBannerTimer > 0) this.bundleBannerTimer = Math.max(0, this.bundleBannerTimer - dt);
    if (this.zakiBannerTimer > 0) this.zakiBannerTimer = Math.max(0, this.zakiBannerTimer - dt);
    if (this.zakiRetreatBannerTimer > 0) this.zakiRetreatBannerTimer = Math.max(0, this.zakiRetreatBannerTimer - dt);
    if (this.umarBannerTimer > 0) this.umarBannerTimer = Math.max(0, this.umarBannerTimer - dt);
    if (this.umarRetreatBannerTimer > 0) this.umarRetreatBannerTimer = Math.max(0, this.umarRetreatBannerTimer - dt);

    if (this.pendingGameOver) {
      this.deathDelayTimer -= dt;
      this.arrestElapsed += dt;
      const t = this.arrestElapsed;
      this.chaserRig.root.visible = true;
      this.chaserRig.shadowDisc.visible = true;

      if (t < 0.68) {
        // Phase 1: Player topples stunned while police officer sprints in from behind!
        const p = t / 0.68;
        this.koTopple = Math.min(1, p * 1.4);
        this.activeRig.bodyPivot.rotation.x = -this.koTopple * 1.05;
        this.activeRig.bodyPivot.position.y = Math.max(0, (1 - p) * 0.15);
        this.activeRig.root.position.set(this.sim.x, Math.max(0, this.sim.y * (1 - p)), this.sim.z + p * 0.25);
        this.activeRig.shadowDisc.position.set(this.sim.x, 0.03, this.activeRig.root.position.z);

        const targetChaserZ = this.activeRig.root.position.z + 0.85;
        this.chaserX += (this.sim.x - this.chaserX) * (1 - Math.exp(-9 * dt));
        this.chaserZ += (targetChaserZ - this.chaserZ) * (1 - Math.exp(-7.5 * dt));
        const sprint = Math.sin(t * 20);
        this.chaserRig.root.position.set(this.chaserX, 0, this.chaserZ);
        this.chaserRig.root.rotation.set(0, 0, 0);
        this.chaserRig.shadowDisc.position.set(this.chaserX, 0.03, this.chaserZ);
        this.chaserRig.bodyPivot.position.y = Math.abs(Math.sin(t * 20)) * 0.11;
        this.chaserRig.bodyPivot.rotation.x = -0.32;
        this.chaserRig.leftLeg.rotation.x = sprint * 0.95;
        this.chaserRig.rightLeg.rotation.x = -sprint * 0.95;
        this.chaserRig.leftArm.rotation.x = -1.25 + sprint * 0.25;
        this.chaserRig.rightArm.rotation.x = -1.15 - sprint * 0.25;
      } else if (t < 1.25) {
        // Phase 2: Police grabs the player's shoulders & hauls them upright!
        const p = (t - 0.68) / 0.57;
        if (!this.arrestGrabBurstPlayed) {
          this.arrestGrabBurstPlayed = true;
          this.spawnBurst(this.sim.x, 1.35, this.activeRig.root.position.z, 0x3b82f6, 14, 7);
          this.spawnBurst(this.sim.x, 1.35, this.activeRig.root.position.z, 0xef4444, 14, 7);
          this.trauma = Math.min(1, this.trauma + 0.35);
        }
        const upright = 1 - Math.min(1, p);
        this.activeRig.bodyPivot.rotation.x = -upright * 1.05 + (1 - upright) * 0.18;
        this.activeRig.leftArm.rotation.x = -0.45 + Math.sin(t * 14) * 0.18;
        this.activeRig.rightArm.rotation.x = -0.45 - Math.sin(t * 14) * 0.18;
        this.activeRig.headPivot.rotation.y = Math.sin(t * 10) * 0.35;

        this.chaserX += (this.sim.x + 0.42 - this.chaserX) * (1 - Math.exp(-10 * dt));
        this.chaserZ += (this.activeRig.root.position.z + 0.52 - this.chaserZ) * (1 - Math.exp(-10 * dt));
        this.chaserRig.root.position.set(this.chaserX, 0, this.chaserZ);
        this.chaserRig.root.rotation.y = 0.22 * p;
        this.chaserRig.shadowDisc.position.set(this.chaserX, 0.03, this.chaserZ);
        this.chaserRig.bodyPivot.position.y = Math.sin(p * Math.PI) * 0.06;
        this.chaserRig.bodyPivot.rotation.x = -0.18;
        this.chaserRig.leftLeg.rotation.x = 0.25;
        this.chaserRig.rightLeg.rotation.x = -0.25;
        this.chaserRig.leftArm.rotation.x = -1.45;
        this.chaserRig.rightArm.rotation.x = -1.35;
      } else {
        // Phase 3: Police drags/walks the caught player away off to the side!
        const walk = Math.sin(t * 9.5);
        const sideDir = this.sim.x >= 0 ? -1 : 1;
        this.activeRig.root.position.x += sideDir * dt * 1.45;
        this.activeRig.root.position.z += dt * 1.85;
        this.activeRig.root.rotation.y += (sideDir * -0.95 - this.activeRig.root.rotation.y) * (1 - Math.exp(-6 * dt));
        this.activeRig.bodyPivot.rotation.x = 0.22;
        this.activeRig.bodyPivot.position.y = Math.abs(walk) * 0.06;
        this.activeRig.leftLeg.rotation.x = walk * 0.48;
        this.activeRig.rightLeg.rotation.x = -walk * 0.48;
        this.activeRig.leftArm.rotation.x = -0.25;
        this.activeRig.rightArm.rotation.x = -0.25;
        this.activeRig.shadowDisc.position.set(this.activeRig.root.position.x, 0.03, this.activeRig.root.position.z);

        this.chaserX = this.activeRig.root.position.x - sideDir * 0.58;
        this.chaserZ = this.activeRig.root.position.z + 0.42;
        this.chaserRig.root.position.set(this.chaserX, 0, this.chaserZ);
        this.chaserRig.root.rotation.y += (sideDir * -1.1 - this.chaserRig.root.rotation.y) * (1 - Math.exp(-6 * dt));
        this.chaserRig.shadowDisc.position.set(this.chaserX, 0.03, this.chaserZ);
        this.chaserRig.bodyPivot.position.y = Math.abs(walk) * 0.08;
        this.chaserRig.bodyPivot.rotation.x = -0.14;
        this.chaserRig.leftLeg.rotation.x = walk * 0.65;
        this.chaserRig.rightLeg.rotation.x = -walk * 0.65;
        this.chaserRig.leftArm.rotation.x = -1.42;
        this.chaserRig.rightArm.rotation.x = -1.2;
      }

      // Dramatic 3/4 camera framing so player clearly watches the police officer take them away
      const midX = (this.activeRig.root.position.x + this.chaserX) * 0.5;
      const midZ = (this.activeRig.root.position.z + this.chaserZ) * 0.5;
      const camSide = this.sim.x >= 0 ? -2.6 : 2.6;
      _camTargetPos.set(midX + camSide, 3.15, midZ + 6.4);
      _camTargetLook.set(midX, 1.15, midZ);
      const ck = 1 - Math.exp(-5.5 * dt);
      this.camera.position.lerp(_camTargetPos, ck);
      _camCurrentLook.lerp(_camTargetLook, ck);
      this.camera.lookAt(_camCurrentLook);

      if (this.deathDelayTimer <= 0) {
        this.phase = 'gameover';
        this.syncBodyState();
        this.emitHud(true);
      }
      return;
    }

    if (this.hitstopTimer > 0) {
      this.hitstopTimer -= dt;
      this.applyChaseCamera(dt);
      return;
    }

    this.elapsedRunSec += dt;

    const abilityEnded = stepPlayerAbility(this.sim, dt);
    if (abilityEnded) {
      this.pappuTeleportTimer = 0;
      this.activeRig.abilityGroup.visible = false;
      this.activeRig.materialsToFade.forEach((m) => (m.opacity = 1));
      this.syncBodyState();
      this.emitHud(true);
    }

    if (
      this.sim.abilityActive &&
      getCharacter(this.sim.characterId).abilityId === 'pappu_og'
    ) {
      this.pappuTeleportTimer -= dt;
      if (this.pappuTeleportTimer <= 0) {
        this.pappuTeleportTimer = PAPPU_TELEPORT_INTERVAL_SEC;
        this.executePappuForwardTeleport();
      }
    }

    const targetSpeed = getTargetSpeed(
      this.elapsedRunSec,
      this.sim.characterId,
      this.sim.abilityActive,
      this.sim.score
    );
    this.speed += (targetSpeed - this.speed) * (1 - Math.exp(-5.5 * dt));

    const moveDist = this.speed * dt;
    this.sim.distance += moveDist;
    this.sim.score += moveDist * 1.0;
    this.spawnZ += moveDist;

    // Award FREE Special Bundle (50,000 score) and FREE Gold Bundle (100,000 score)!
    if (!this.isSeededRun) {
      const newlyEarnedBundles = checkMilestoneBundles(this.sim.score, this.unlockedBundles);
      if (newlyEarnedBundles.length > 0) {
        for (const bid of newlyEarnedBundles) {
          this.unlockedBundles.add(bid);
          const bSpec = getBundle(bid);
          for (const sid of bSpec.skinIds) {
            this.unlockedSkins.add(sid);
          }
          this.bundleBannerTimer = 4.4;
          this.bundleBannerTitle = `FREE ${bSpec.name} Unlocked!`;
          this.bundleBannerSub = `Awarded for reaching ${bSpec.unlockScore?.toLocaleString()} score!`;
          soundEngine.playUnlock();
          this.spawnBurst(this.sim.x, this.sim.y + 1.5, this.sim.z, getSkin(bSpec.skinIds[0]).accentNum, 30, 11);
        }
        this.persistProgress(true);
        this.emitHud(true);
      }
    }

    // Trigger Zaki lava villain arrival at 2000 points (3 magma wall waves)!
    if (updateZakiEncounter(this.sim)) {
      this.zakiMesh.visible = true;
      this.zakiBannerTimer = 3.6;
      this.zakiRetreatTimer = 0;
      soundEngine.playZakiArrival();
      soundEngine.playVillainDialogue(this.sim.characterId);
      this.trauma = Math.min(1, this.trauma + 0.42);
      this.spawnBurst(0, 2.2, -16, 0xf97316, 24, 11);
      this.syncBodyState();
      this.emitHud(true);
    }

    // Hover Zaki menacingly ahead while active, and retreat after all 3 magma walls clear!
    if (this.sim.zakiActive) {
      this.zakiMesh.visible = true;
      this.zakiMesh.position.set(
        Math.sin(this.runTimeAll * 1.35 + 0.9) * 3.1,
        0.75 + Math.sin(this.runTimeAll * 2.8) * 0.3,
        -19.5
      );
      this.zakiMesh.rotation.y = Math.sin(this.runTimeAll * 1.5) * 0.28;
      const zl = this.zakiMesh.getObjectByName('zakiOrbL');
      const zr = this.zakiMesh.getObjectByName('zakiOrbR');
      if (zl) zl.rotation.y = this.runTimeAll * 2.8;
      if (zr) zr.rotation.y = -this.runTimeAll * 2.8;

      const hasPendingMagma = this.obstacles.some(
        (o) => o.data.kind === 'magma_wall' && !o.data.smashed && o.data.z <= 2
      );
      if (this.sim.zakiMagmaWallsSpawned >= 3 && !hasPendingMagma) {
        if (finishZakiRetreat(this.sim)) {
          this.zakiRetreatTimer = 1.6;
          this.zakiRetreatBannerTimer = 3.6;
          soundEngine.playVillainRetreat();
          this.spawnBurst(this.zakiMesh.position.x, 2.4, this.zakiMesh.position.z, 0xf97316, 24, 12);
          this.syncBodyState();
          this.emitHud(true);
        }
      }
    } else if (this.zakiRetreatTimer > 0) {
      this.zakiRetreatTimer = Math.max(0, this.zakiRetreatTimer - dt);
      this.zakiMesh.position.y += dt * 7.5;
      this.zakiMesh.position.z -= dt * 16;
      this.zakiMesh.rotation.y += dt * 4.5;
      if (this.zakiRetreatTimer <= 0) {
        this.zakiMesh.visible = false;
      }
    }

    // Trigger Umar villain arrival at 5000 points (3 ice wall waves)!
    if (updateUmarEncounter(this.sim)) {
      this.umarMesh.visible = true;
      this.umarBannerTimer = 3.6;
      this.umarRetreatTimer = 0;
      soundEngine.playUmarArrival();
      soundEngine.playVillainDialogue(this.sim.characterId);
      this.trauma = Math.min(1, this.trauma + 0.45);
      this.spawnBurst(0, 2.2, -16, 0x38bdf8, 24, 11);
      this.syncBodyState();
      this.emitHud(true);
    }

    // Hover Umar menacingly ahead while active, and retreat right after all 3 ice walls clear!
    if (this.sim.umarActive) {
      this.umarMesh.visible = true;
      this.umarMesh.position.set(
        Math.sin(this.runTimeAll * 1.25) * 3.1,
        0.75 + Math.sin(this.runTimeAll * 2.6) * 0.3,
        -19.5
      );
      this.umarMesh.rotation.y = Math.sin(this.runTimeAll * 1.4) * 0.25;
      const cl = this.umarMesh.getObjectByName('umarCrystalL');
      const cr = this.umarMesh.getObjectByName('umarCrystalR');
      if (cl) cl.rotation.y = this.runTimeAll * 2.2;
      if (cr) cr.rotation.y = -this.runTimeAll * 2.2;

      const hasPendingIce = this.obstacles.some(
        (o) => o.data.kind === 'ice_wall' && !o.data.smashed && o.data.z <= 2
      );
      if (this.sim.umarIceWallsSpawned >= 3 && !hasPendingIce) {
        if (finishUmarRetreat(this.sim)) {
          this.umarRetreatTimer = 1.6;
          this.umarRetreatBannerTimer = 3.6;
          soundEngine.playVillainRetreat();
          this.spawnBurst(this.umarMesh.position.x, 2.4, this.umarMesh.position.z, 0x38bdf8, 24, 12);
          this.syncBodyState();
          this.emitHud(true);
        }
      }
    } else if (this.umarRetreatTimer > 0) {
      this.umarRetreatTimer = Math.max(0, this.umarRetreatTimer - dt);
      this.umarMesh.position.y += dt * 7.5;
      this.umarMesh.position.z -= dt * 16;
      this.umarMesh.rotation.y += dt * 4.5;
      if (this.umarRetreatTimer <= 0) {
        this.umarMesh.visible = false;
      }
    }

    if (this.sim.comboTimer > 0) {
      this.sim.comboTimer -= dt;
      if (this.sim.comboTimer <= 0) this.sim.comboCount = 0;
    }

    const targetX = laneToX(this.sim.lane);
    const prevX = this.sim.x;
    this.sim.x += (targetX - this.sim.x) * (1 - Math.exp(-15 * dt));
    const lateralVel = (this.sim.x - prevX) / dt;

    const supportY = getSupportSurfaceY(
      this.sim,
      this.obstacles.map((o) => o.data)
    );
    this.currentSupportY = supportY;
    const vert = stepVerticalPhysics(this.sim, dt, supportY);
    const activeSpec = getCharacter(this.sim.characterId);
    if (vert.jumped) {
      const superJump =
        (activeSpec.abilityId === 'magnet_jump' ||
          activeSpec.abilityId === 'rocket_boots' ||
          activeSpec.abilityId === 'tidal_wave' ||
          activeSpec.abilityId === 'high_jump') &&
        this.sim.abilityActive;
      soundEngine.playJump(superJump);
      if (activeSpec.abilityId === 'fart_man') {
        soundEngine.playFartBurst(1.25 + this.rng() * 0.2, 0.16);
        this.spawnBurst(this.sim.x, this.sim.y + 0.65, this.sim.z + 0.55, 0x84cc16, 7, 5);
      }
      this.squashX = 0.84;
      this.squashY = 1.22;
      const burstColor =
        activeSpec.abilityId === 'rocket_boots' && this.sim.abilityActive
          ? 0xf97316
          : superJump
            ? activeSpec.accentNum
            : 0xfef3c7;
      this.spawnBurst(this.sim.x, 0.15, this.sim.z, burstColor, superJump ? 12 : 6, superJump ? 7 : 4);
    }
    if (vert.landed) {
      this.squashX = 1.22;
      this.squashY = 0.78;
      if (
        (activeSpec.abilityId === 'rocket_boots' ||
          activeSpec.abilityId === 'tidal_wave' ||
          activeSpec.abilityId === 'high_jump') &&
        this.sim.abilityActive
      ) {
        this.trauma = Math.min(1, this.trauma + 0.32);
        this.spawnBurst(this.sim.x, 0.25, this.sim.z, activeSpec.accentNum, 16, 8);
      } else {
        this.spawnBurst(this.sim.x, 0.1, this.sim.z, 0xd6cfc2, 5, 3.5);
      }
    }
    if (vert.startedRoll) {
      soundEngine.playRoll();
      this.squashX = 1.18;
      this.squashY = 0.72;
    }

    for (const seg of this.trackSegments) {
      seg.position.z += moveDist;
      if (seg.position.z > 28) {
        seg.position.z -= SEG_COUNT * SEG_LENGTH;
      }
    }

    while (this.spawnZ > -136) {
      this.spawnNextChunk();
    }

    const isPappuTimeSlow =
      this.sim.abilityActive && activeSpec.abilityId === 'pappu_og';
    let didCrash = false;
    for (let i = this.obstacles.length - 1; i >= 0; i--) {
      const ob = this.obstacles[i];
      const trafficSpeed = isPappuTimeSlow ? ob.data.speed * 0.45 : ob.data.speed;
      ob.data.z += moveDist + trafficSpeed * dt;
      ob.mesh.position.z = ob.data.z;
      ob.shadow.position.z = ob.data.z;

      if (!ob.data.smashed) {
        const outcome = resolveObstacleCollision(this.sim, ob.data);
        if (outcome === 'melt_ice') {
          soundEngine.playIceBreak();
          this.hitstopTimer = 0.045;
          this.trauma = Math.min(1, this.trauma + 0.55);
          this.spawnBurst(ob.data.x, 1.4, ob.data.z, 0x38bdf8, 18, 11);
          this.spawnBurst(ob.data.x, 1.6, ob.data.z, 0xf97316, 12, 9);
          ob.mesh.visible = false;
          ob.shadow.visible = false;
          this.emitHud(true);
        } else if (outcome === 'cool_magma') {
          soundEngine.playMagmaCool();
          this.hitstopTimer = 0.045;
          this.trauma = Math.min(1, this.trauma + 0.55);
          this.spawnBurst(ob.data.x, 1.4, ob.data.z, 0x0ea5e9, 18, 11);
          this.spawnBurst(ob.data.x, 1.7, ob.data.z, 0xe2e8f0, 14, 9);
          ob.mesh.visible = false;
          ob.shadow.visible = false;
          this.emitHud(true);
        } else if (outcome === 'smash') {
          soundEngine.playSmash();
          this.hitstopTimer = 0.045;
          this.trauma = Math.min(1, this.trauma + 0.55);
          this.spawnBurst(ob.data.x, ob.data.bottomY + 1.2, ob.data.z, 0xf97316, 18, 12);
          this.spawnBurst(ob.data.x, ob.data.bottomY + 1.4, ob.data.z, 0xfacc15, 10, 9);
          ob.mesh.visible = false;
          ob.shadow.visible = false;
          this.emitHud(true);
        } else if (outcome === 'crash') {
          didCrash = true;
          this.crashReason =
            ob.data.kind === 'ice_wall'
              ? 'Blocked by an ice wall — grab Fire!'
              : ob.data.kind === 'magma_wall'
                ? 'Blocked by a magma wall — dodge or grab Water!'
                : ob.data.kind.startsWith('train')
                  ? this.selectedMap === 'highway'
                    ? 'Hit an oncoming highway car'
                    : 'Hit an oncoming subway train'
                  : ob.data.kind === 'high_barrier'
                    ? 'Clipped an overhead gate'
                    : this.selectedMap === 'highway'
                      ? 'Tripped over a highway barrier'
                      : 'Tripped over a track barrier';
          break;
        }
      }

      if (ob.data.z > 20) {
        this.scene.remove(ob.mesh);
        this.scene.remove(ob.shadow);
        this.obstacles.splice(i, 1);
      }
    }

    if (didCrash) {
      this.sim.alive = false;
      this.pendingGameOver = true;
      this.deathDelayTimer = 2.15;
      this.arrestElapsed = 0;
      this.arrestGrabBurstPlayed = false;
      this.hitstopTimer = 0.06;
      this.trauma = 0.9;
      if (!this.chaserRig.root.visible || this.chaserZ > 6.2) {
        this.chaserZ = 6.2;
        this.chaserX = this.sim.x + (this.sim.lane === 1 ? -0.95 : 0.95);
      }
      this.chaserRig.root.rotation.set(0, 0, 0);
      this.chaserRig.root.position.set(this.chaserX, 0, this.chaserZ);
      this.chaserRig.root.visible = true;
      this.chaserRig.shadowDisc.position.set(this.chaserX, 0.03, this.chaserZ);
      this.chaserRig.shadowDisc.visible = true;
      soundEngine.playCrash();
      soundEngine.playPoliceArrest();
      soundEngine.playDeathDialogue(this.sim.characterId);
      this.spawnBurst(this.sim.x, this.sim.y + 1.1, this.sim.z, 0xef4444, 24, 10);
      this.spawnBurst(this.sim.x, this.sim.y + 1.0, this.sim.z, 0xfef3c7, 12, 8);
      if (!this.isSeededRun) {
        const finalScore = Math.round(this.sim.score);
        if (finalScore > this.bestScore) {
          this.bestScore = finalScore;
        }
        this.bankRunCoinsIfNeeded(false);
        this.persistProgress(true);
      }
      this.emitHud(true);
      return;
    }

    for (let i = this.coins.length - 1; i >= 0; i--) {
      const c = this.coins[i];
      const prevX = c.data.x;
      const prevY = c.data.y;
      const prevZ = c.data.z;
      c.data.z += moveDist;

      if (!c.data.collected && shouldMagnetAttract(this.sim, c.data)) {
        const dx = this.sim.x - c.data.x;
        const dy = this.sim.y + (this.sim.rolling ? 0.55 : 1.0) - c.data.y;
        const dz = this.sim.z - c.data.z;
        const dist = Math.hypot(dx, dy, dz) || 1;
        const pullSpeed = Math.max(MAGNET_PULL_SPEED, this.speed * 1.65 + 22);
        const pull = Math.min(dist, pullSpeed * dt);
        c.data.x += (dx / dist) * pull;
        c.data.y += (dy / dist) * pull;
        c.data.z += (dz / dist) * pull;
      } else {
        c.data.y = c.baseY + Math.sin(this.runTimeAll * 3.4 + c.data.id) * 0.14;
      }

      c.mesh.position.set(c.data.x, c.data.y, c.data.z);
      c.mesh.rotation.y += dt * (c.data.kind === 'gold' ? 2.5 : 3.2);
      const halo = c.mesh.getObjectByName('purpleHalo');
      if (halo) {
        halo.rotation.x = this.runTimeAll * 3.1;
        halo.rotation.y = this.runTimeAll * 1.9;
      }
      const fHalo = c.mesh.getObjectByName('fireHalo');
      if (fHalo) {
        fHalo.rotation.x = this.runTimeAll * 3.6;
        fHalo.rotation.z = this.runTimeAll * 2.4;
      }
      const wHalo = c.mesh.getObjectByName('waterHalo');
      if (wHalo) {
        wHalo.rotation.x = this.runTimeAll * 3.4;
        wHalo.rotation.y = this.runTimeAll * 2.6;
      }
      c.shadow.position.set(c.data.x, 0.028, c.data.z);

      if (
        !c.data.collected &&
        didCollectCoinSwept(this.sim, prevX, prevY, prevZ, c.data)
      ) {
          c.data.collected = true;
          c.mesh.visible = false;
          c.shadow.visible = false;
          collectCoin(this.sim, c.data.kind);
          if (c.data.kind === 'purple') {
            this.runPurpleGems += 1;
            soundEngine.playPurpleCoin();
            this.spawnBurst(c.data.x, c.data.y, c.data.z, 0xc084fc, 14, 7);
            this.syncBodyState();
          } else if (c.data.kind === 'fire') {
            soundEngine.playFirePickup();
            this.spawnBurst(c.data.x, c.data.y, c.data.z, 0xf97316, 16, 8);
            this.syncBodyState();
          } else if (c.data.kind === 'water') {
            soundEngine.playWaterPickup();
            this.spawnBurst(c.data.x, c.data.y, c.data.z, 0x0ea5e9, 16, 8);
            this.syncBodyState();
          } else {
            soundEngine.playGoldCoin(this.sim.comboCount);
            this.spawnBurst(c.data.x, c.data.y, c.data.z, 0xfacc15, 6, 5);
          }
          this.emitHud(true);
      }

      if (c.data.z > 16 || c.data.collected) {
        this.scene.remove(c.mesh);
        this.scene.remove(c.shadow);
        this.coins.splice(i, 1);
      }
    }

    // Animate breakable intro train & flying debris during opening smash -> police chase!
    if (this.introTimer > 0) {
      const introElapsed = 3.2 - this.introTimer;
      if (!this.introTrainBroken) {
        // Keep the parked intro train right in front of the player until the smash moment
        const trainZ = -9.4 + Math.min(1, introElapsed / 0.62) * 3.1;
        this.introTrainGroup.position.set(0, 0, trainZ);
        this.introTrainGroup.visible = true;
        if (introElapsed >= 0.62) {
          this.introTrainBroken = true;
          this.introTrainGroup.visible = false;
          soundEngine.playSmash();
          this.trauma = Math.min(1, this.trauma + 0.8);
          this.hitstopTimer = 0.055;
          this.spawnBurst(0, 1.8, -1.6, 0xef4444, 24, 14);
          this.spawnBurst(0, 2.0, -1.6, 0xfacc15, 22, 13);
          this.spawnBurst(0, 1.4, -1.6, 0xe2e8f0, 18, 12);
          for (let i = 0; i < this.introDebris.length; i++) {
            const d = this.introDebris[i];
            const angle = (i / this.introDebris.length) * Math.PI * 2 + 0.35;
            d.mesh.position.set(
              Math.cos(angle) * 0.7,
              1.0 + (i % 3) * 0.75,
              -2.2 + Math.sin(angle) * 0.5
            );
            d.mesh.rotation.set(i * 0.4, i * 0.7, 0);
            d.mesh.visible = true;
            d.vx = Math.cos(angle) * (6.5 + (i % 3) * 2.2);
            d.vy = 5.5 + (i % 4) * 1.9;
            d.vz = -10.5 + (i % 2) * 5.0;
            d.rx = (i % 2 === 0 ? 1 : -1) * 7.5;
            d.ry = (i % 3 === 0 ? 1 : -1) * 6.0;
            d.active = true;
          }
        }
      } else if (!this.introWhistlePlayed && introElapsed >= 0.84) {
        this.introWhistlePlayed = true;
        soundEngine.playStartWhistle();
      }
    }

    for (const d of this.introDebris) {
      if (!d.active) continue;
      d.vy -= 22 * dt;
      d.mesh.position.x += d.vx * dt;
      d.mesh.position.y += d.vy * dt;
      d.mesh.position.z += (d.vz + this.speed * 0.45) * dt;
      d.mesh.rotation.x += d.rx * dt;
      d.mesh.rotation.y += d.ry * dt;
      if (d.mesh.position.y < -2 || d.mesh.position.z > 14) {
        d.active = false;
        d.mesh.visible = false;
      }
    }

    this.updateActiveCharacterVisuals(dt, lateralVel);
    this.updateChaserVisuals(dt);

    this.sunLight.position.set(this.sim.x + 16, 28, this.sim.z + 18);
    this.sunLight.target.position.set(this.sim.x, 0, this.sim.z - 12);
    this.applyChaseCamera(dt);
  }

  private updateChaserVisuals(dt: number) {
    const isIntro = this.introTimer > 0;
    if (isIntro) {
      const introElapsed = 3.2 - this.introTimer;
      this.chaserRig.root.visible = true;
      this.chaserRig.shadowDisc.visible = true;
      const gPhase = this.gaitPhase + 1.1;
      const stride = Math.sin(gPhase);

      if (introElapsed < 0.72) {
        // Watching player smash the train from back-right, startled!
        const startled = introElapsed >= 0.62;
        this.chaserX += (1.75 - this.chaserX) * (1 - Math.exp(-5 * dt));
        this.chaserZ += (2.65 - this.chaserZ) * (1 - Math.exp(-5 * dt));
        this.chaserRig.root.position.set(this.chaserX, 0, this.chaserZ);
        this.chaserRig.root.rotation.set(0, -0.35, 0);
        this.chaserRig.shadowDisc.position.set(this.chaserX, 0.03, this.chaserZ);
        this.chaserRig.bodyPivot.position.y = startled ? 0.22 : Math.abs(Math.sin(this.runTimeAll * 5)) * 0.05;
        this.chaserRig.bodyPivot.rotation.x = startled ? 0.14 : -0.05;
        this.chaserRig.leftLeg.rotation.x = 0.08;
        this.chaserRig.rightLeg.rotation.x = -0.08;
        this.chaserRig.leftArm.rotation.x = startled ? -2.4 : -0.35;
        this.chaserRig.rightArm.rotation.x = startled ? -1.8 : -0.7;
        return;
      }

      // Immediately after the train breaks, police bursts into a furious waving chase!
      const targetZ = 1.9;
      const lateralOffset = this.sim.lane === 1 ? -1.05 : 1.05;
      const targetX = this.sim.x + lateralOffset;
      this.chaserZ += (targetZ - this.chaserZ) * (1 - Math.exp(-5.5 * dt));
      this.chaserX += (targetX - this.chaserX) * (1 - Math.exp(-6.5 * dt));

      this.chaserRig.root.position.set(this.chaserX, 0, this.chaserZ);
      this.chaserRig.root.rotation.set(0, 0, 0);
      this.chaserRig.shadowDisc.position.set(this.chaserX, 0.03, this.chaserZ);

      this.chaserRig.bodyPivot.position.y = Math.abs(Math.sin(gPhase * 2)) * 0.11;
      this.chaserRig.bodyPivot.rotation.x = -0.28;
      this.chaserRig.bodyPivot.rotation.z = THREE.MathUtils.clamp((this.sim.x - this.chaserX) * -0.09, -0.22, 0.22);
      this.chaserRig.leftLeg.rotation.x = stride * 0.98;
      this.chaserRig.rightLeg.rotation.x = -stride * 0.98;
      // Furious waving left arm during chase!
      this.chaserRig.leftArm.rotation.x = -2.35 + Math.sin(this.runTimeAll * 17) * 0.42;
      // Right arm points glowing flashlight forward at the runner
      this.chaserRig.rightArm.rotation.x = -1.1 + Math.sin(gPhase) * 0.14;
      return;
    }

    // After the opening animation, police smoothly drops BACK behind the camera so the player runs unobstructed
    if (!this.chaserRig.root.visible) return;
    const retreatTargetZ = 12.6;
    const lateralOffset = this.sim.lane === 1 ? -0.9 : 0.9;
    this.chaserZ += (retreatTargetZ - this.chaserZ) * (1 - Math.exp(-1.75 * dt));
    this.chaserX += (this.sim.x + lateralOffset - this.chaserX) * (1 - Math.exp(-4.5 * dt));
    this.chaserRig.root.position.set(this.chaserX, 0, this.chaserZ);
    this.chaserRig.shadowDisc.position.set(this.chaserX, 0.03, this.chaserZ);

    const gPhase = this.gaitPhase + 1.1;
    const stride = Math.sin(gPhase);
    this.chaserRig.bodyPivot.position.y = Math.abs(Math.sin(gPhase * 2)) * 0.08;
    this.chaserRig.bodyPivot.rotation.x = -0.15;
    this.chaserRig.leftLeg.rotation.x = stride * 0.8;
    this.chaserRig.rightLeg.rotation.x = -stride * 0.8;
    this.chaserRig.leftArm.rotation.x = -stride * 0.75;
    this.chaserRig.rightArm.rotation.x = -0.75 + Math.sin(gPhase) * 0.12;

    if (this.chaserZ > 11.4) {
      this.chaserRig.root.visible = false;
      this.chaserRig.shadowDisc.visible = false;
    }
  }

  private updateActiveCharacterVisuals(dt: number, lateralVel: number) {
    const rig = this.activeRig;
    rig.root.position.set(this.sim.x, this.sim.y, this.sim.z);
    rig.root.rotation.y = 0;

    const shadowBaseY = this.phase === 'playing' ? this.currentSupportY : 0;
    rig.shadowDisc.position.set(this.sim.x, shadowBaseY + 0.03, this.sim.z);
    rig.shadowDisc.scale.setScalar(
      Math.max(0.32, 1 - Math.max(0, this.sim.y - shadowBaseY) * 0.11)
    );

    this.squashX += (1 - this.squashX) * (1 - Math.exp(-13 * dt));
    this.squashY += (1 - this.squashY) * (1 - Math.exp(-13 * dt));

    const abilityId = getCharacter(this.sim.characterId).abilityId;
    const isFlying =
      this.sim.abilityActive &&
      (abilityId === 'fly' || abilityId === 'galaxy_nova' || abilityId === 'pappu_og');
    const isDashing = this.sim.abilityActive && abilityId === 'dash';
    const isInvisible = this.sim.abilityActive && abilityId === 'invisible';
    const isMagnet = this.sim.abilityActive && abilityId === 'magnet_jump';
    const isSlowTime = this.sim.abilityActive && abilityId === 'slow_time';
    const isShield = this.sim.abilityActive && abilityId === 'shield';
    const isTornado = this.sim.abilityActive && abilityId === 'tornado';
    const isRocket = this.sim.abilityActive && abilityId === 'rocket_boots';
    const isCoinStorm = this.sim.abilityActive && abilityId === 'coin_storm';
    const isThunder = this.sim.abilityActive && abilityId === 'thunder';
    const isNova = this.sim.abilityActive && abilityId === 'galaxy_nova';
    const isWaterWave = this.sim.abilityActive && abilityId === 'tidal_wave';
    const isMoney4x = this.sim.abilityActive && abilityId === 'money_4x';
    const isFireStorm = this.sim.abilityActive && abilityId === 'fire_storm';
    const isHighJump = this.sim.abilityActive && abilityId === 'high_jump';
    const isFartMan = this.sim.abilityActive && abilityId === 'fart_man';
    const isPappuOg = this.sim.abilityActive && abilityId === 'pappu_og';

    rig.abilityGroup.visible = this.sim.abilityActive;

    const targetOpacity = isInvisible
      ? 0.34 + Math.sin(this.runTimeAll * 10) * 0.08
      : isPappuOg
        ? 0.8 + Math.sin(this.runTimeAll * 12) * 0.14
        : 1;
    for (const m of rig.materialsToFade) {
      m.opacity += (targetOpacity - m.opacity) * (1 - Math.exp(-10 * dt));
    }

    this.gaitPhase += this.speed * dt * 0.92;
    const stride = this.sim.grounded && !this.sim.rolling ? Math.sin(this.gaitPhase) : 0;

    if (isFlying) {
      rig.bodyPivot.rotation.x = -0.95;
      rig.bodyPivot.rotation.z = THREE.MathUtils.clamp(-lateralVel * 0.04, -0.4, 0.4);
      rig.bodyPivot.position.y = 0.25 + Math.sin(this.runTimeAll * 8) * 0.08;
      rig.leftLeg.rotation.x = 0.15;
      rig.rightLeg.rotation.x = 0.25;
      rig.leftArm.rotation.x = -0.4;
      rig.rightArm.rotation.x = -0.4;
      if (rig.wingsGroup) rig.wingsGroup.rotation.x = Math.sin(this.runTimeAll * 12) * 0.12;
      if (this.rng() > 0.6) {
        this.spawnBurst(this.sim.x, this.sim.y + 0.4, this.sim.z + 0.7, 0x5eead4, 1, 2.5);
      }
    } else if (this.sim.rolling) {
      rig.bodyPivot.rotation.x = -0.82;
      rig.bodyPivot.position.y = -0.18;
      rig.leftLeg.rotation.x = 1.0;
      rig.rightLeg.rotation.x = 1.0;
      rig.leftArm.rotation.x = 0.7;
      rig.rightArm.rotation.x = 0.7;
      rig.bodyPivot.scale.set(this.squashX * 1.12, this.squashY * 0.6, this.squashX);
      return;
    } else {
      rig.bodyPivot.rotation.x = isDashing || isFireStorm ? -0.45 : -0.12;
      rig.bodyPivot.rotation.z = THREE.MathUtils.clamp(-lateralVel * 0.032, -0.28, 0.28);
      rig.bodyPivot.position.y = this.sim.grounded ? Math.abs(Math.sin(this.gaitPhase * 2)) * 0.09 : 0;
      rig.leftLeg.rotation.x = this.sim.grounded ? stride * 0.85 : 0.45;
      rig.rightLeg.rotation.x = this.sim.grounded ? -stride * 0.85 : -0.45;
      rig.leftArm.rotation.x = this.sim.grounded ? -stride * 0.85 : -0.6;
      rig.rightArm.rotation.x = this.sim.grounded ? stride * 0.85 : 0.35;
    }

    if (this.introTimer > 0) {
      this.introTimer = Math.max(0, this.introTimer - dt);
      const introElapsed = 3.2 - this.introTimer;
      if (introElapsed < 0.72) {
        // Dramatic forward flying smash kick into the parked train!
        const p = Math.min(1, introElapsed / 0.62);
        const smashArc = Math.sin(p * Math.PI);
        rig.bodyPivot.position.y += smashArc * 0.95;
        rig.bodyPivot.rotation.x = -0.45 - smashArc * 0.3;
        rig.rightLeg.rotation.x = -1.35 * smashArc;
        rig.leftArm.rotation.x = -1.9 * smashArc;
        rig.rightArm.rotation.x = -1.9 * smashArc;
      } else {
        // Glance back at the angry police officer and bolt!
        const chaseP = Math.min(1, (introElapsed - 0.72) / 2.48);
        const hop = Math.sin(Math.min(1, chaseP * 2.2) * Math.PI) * 0.55;
        rig.bodyPivot.position.y += Math.max(0, hop);
        const glance = Math.sin(Math.min(1, chaseP * 1.45) * Math.PI) * 0.85;
        rig.headPivot.rotation.y = glance;
        if (chaseP < 0.4) {
          rig.rightArm.rotation.x = -2.1 + Math.sin(this.runTimeAll * 18) * 0.35;
        }
      }
    } else {
      rig.headPivot.rotation.y += (0 - rig.headPivot.rotation.y) * (1 - Math.exp(-8 * dt));
    }

    if (isMagnet && rig.magnetRings) {
      rig.magnetRings.rotation.y += dt * 4.2;
      rig.magnetRings.rotation.z = Math.sin(this.runTimeAll * 5) * 0.2;
    }
    if (isDashing && rig.dashCone) {
      rig.dashCone.rotation.z += dt * 10;
      if (this.rng() > 0.45) {
        this.spawnBurst(this.sim.x, this.sim.y + 0.8, this.sim.z + 0.8, 0xf97316, 1, 5);
      }
    }
    if (isInvisible && rig.ghostHalo) rig.ghostHalo.rotation.z += dt * 3.8;
    if (isSlowTime && rig.clockRings) {
      rig.clockRings.rotation.y += dt * 2.5;
      rig.clockRings.rotation.z += dt * 1.5;
    }
    if (isShield && rig.shieldDome) {
      rig.shieldDome.rotation.y += dt * 2.2;
      rig.shieldDome.rotation.x += dt * 1.1;
    }
    if (isTornado && rig.tornadoGroup) {
      rig.tornadoGroup.rotation.y += dt * 14;
      rig.bodyPivot.rotation.y += dt * 12;
      if (this.rng() > 0.4) {
        this.spawnBurst(
          this.sim.x + (this.rng() - 0.5) * 2.2,
          this.sim.y + 0.4 + this.rng() * 1.6,
          this.sim.z + (this.rng() - 0.5) * 2.2,
          0x7dd3fc,
          1,
          5
        );
      }
    } else {
      rig.bodyPivot.rotation.y = 0;
    }
    if (isRocket && rig.rocketFlames) {
      rig.rocketFlames.rotation.y += dt * 6;
      if (!this.sim.grounded && this.rng() > 0.35) {
        this.spawnBurst(this.sim.x, this.sim.y + 0.1, this.sim.z + 0.2, 0xf97316, 1, 4);
      }
    }
    if (isCoinStorm && rig.coinStormRings) {
      rig.coinStormRings.rotation.y += dt * 5.2;
      if (this.rng() > 0.55) {
        this.spawnBurst(this.sim.x, this.sim.y + 1.1, this.sim.z, 0xfacc15, 1, 4);
      }
    }
    if (isThunder && rig.thunderAura) {
      rig.thunderAura.rotation.y -= dt * 8.5;
      if (this.rng() > 0.5) {
        this.spawnBurst(this.sim.x, this.sim.y + 1.2, this.sim.z - 2.2, 0xfef08a, 1, 7);
      }
    }
    if (isNova && rig.novaGroup) {
      rig.novaGroup.rotation.y += dt * 5.2;
      if (this.rng() > 0.25) {
        this.spawnBurst(
          this.sim.x + (this.rng() - 0.5) * 2.4,
          this.sim.y + 0.5 + this.rng() * 1.4,
          this.sim.z + 0.8,
          this.rng() > 0.5 ? 0xfde047 : 0x2dd4bf,
          1,
          7
        );
      }
    }
    if (isWaterWave && rig.waterWaveGroup) {
      rig.waterWaveGroup.rotation.y += dt * 4.8;
      if (this.rng() > 0.22) {
        this.spawnBurst(
          this.sim.x + (this.rng() - 0.5) * 3.0,
          this.sim.y + 0.35 + this.rng() * 1.6,
          this.sim.z - 0.4 + (this.rng() - 0.5) * 1.8,
          this.rng() > 0.45 ? 0x38bdf8 : 0xe0f2fe,
          1,
          8
        );
      }
    }
    if (isMoney4x && rig.money4xGroup) {
      rig.money4xGroup.rotation.y += dt * 6.0;
      if (this.rng() > 0.35) {
        this.spawnBurst(
          this.sim.x + (this.rng() - 0.5) * 1.8,
          this.sim.y + 0.8 + this.rng() * 1.1,
          this.sim.z + (this.rng() - 0.5) * 1.2,
          this.rng() > 0.35 ? 0xfacc15 : 0x4ade80,
          1,
          6
        );
      }
    }
    if (isFireStorm && rig.fireStormGroup) {
      rig.fireStormGroup.rotation.y += dt * 7.2;
      if (this.rng() > 0.2) {
        this.spawnBurst(
          this.sim.x + (this.rng() - 0.5) * 2.6,
          this.sim.y + 0.35 + this.rng() * 1.5,
          this.sim.z + (this.rng() - 0.5) * 1.6,
          this.rng() > 0.45 ? 0xf97316 : 0xfacc15,
          1,
          9
        );
      }
    }
    if (isHighJump && rig.highJumpGroup) {
      rig.highJumpGroup.rotation.y += dt * 5.2;
      if (!this.sim.grounded && this.rng() > 0.4) {
        this.spawnBurst(
          this.sim.x + (this.rng() - 0.5) * 1.4,
          this.sim.y + 0.15,
          this.sim.z + (this.rng() - 0.5) * 0.8,
          this.rng() > 0.4 ? 0xa3e635 : 0xfde047,
          1,
          5
        );
      }
    }

    if (rig.ratTail) {
      const wagSpeed = this.phase === 'playing' ? 14 : 4.2;
      const wagAmp = this.phase === 'playing' ? 0.38 : 0.2;
      rig.ratTail.rotation.y = Math.sin(this.runTimeAll * wagSpeed) * wagAmp;
      rig.ratTail.rotation.x = this.sim.abilityActive ? -0.22 : Math.cos(this.runTimeAll * (wagSpeed * 0.5)) * 0.08;
    }

    if (isFartMan && rig.fartClouds) {
      this.fartTootTimer -= dt;
      const pulse = 1 + Math.sin(this.runTimeAll * 16) * 0.16;
      rig.fartClouds.scale.set(pulse, 0.92 + Math.cos(this.runTimeAll * 13) * 0.14, pulse * 1.08);
      rig.fartClouds.children.forEach((child, idx) => {
        if (idx < rig.fartClouds!.children.length - 1) {
          child.position.y += Math.sin(this.runTimeAll * 10 + idx * 1.4) * dt * 0.45;
          child.rotation.y += dt * (idx % 2 === 0 ? 1.8 : -1.8);
        }
      });
      if (this.fartTootTimer <= 0 && this.phase === 'playing') {
        this.fartTootTimer = 0.95 + this.rng() * 0.55;
        soundEngine.playFartBurst(0.82 + this.rng() * 0.42);
        this.spawnBurst(this.sim.x, this.sim.y + 0.68, this.sim.z + 0.95, 0xa3e635, 10, 7);
      }
      if (this.rng() > 0.2) {
        this.spawnBurst(
          this.sim.x + (this.rng() - 0.5) * 1.35,
          this.sim.y + 0.45 + this.rng() * 0.85,
          this.sim.z + 0.75 + this.rng() * 1.4,
          this.rng() > 0.45 ? 0x84cc16 : 0x4d7c0f,
          1,
          5
        );
      }
    }

    if (isPappuOg && rig.pappuOgGroup) {
      rig.pappuOgGroup.rotation.y += dt * 7.2;
      if (this.rng() > 0.12) {
        const colors = [0x38bdf8, 0xfacc15, 0xef4444, 0xa855f7, 0x4ade80, 0xf97316];
        const col = colors[Math.floor(this.rng() * colors.length)];
        this.spawnBurst(
          this.sim.x + (this.rng() - 0.5) * 3.0,
          this.sim.y + 0.35 + this.rng() * 1.6,
          this.sim.z + 0.5 + (this.rng() - 0.5) * 1.4,
          col,
          1,
          10
        );
      }
    }

    rig.bodyPivot.scale.set(this.squashX, this.squashY, this.squashX);
  }

  private applyChaseCamera(dt: number) {
    const abilityId = getCharacter(this.sim.characterId).abilityId;
    const isFlying =
      this.sim.abilityActive &&
      (abilityId === 'fly' || abilityId === 'galaxy_nova' || abilityId === 'pappu_og');
    const isDashing =
      this.sim.abilityActive &&
      (abilityId === 'dash' ||
        abilityId === 'tidal_wave' ||
        abilityId === 'fire_storm' ||
        abilityId === 'fart_man' ||
        abilityId === 'pappu_og');
    const isSlow = this.sim.abilityActive && abilityId === 'slow_time';

    const targetFov = isDashing ? 74 : isFlying ? 66 : isSlow ? 55 : 60;
    if (Math.abs(this.camera.fov - targetFov) > 0.05) {
      this.camera.fov += (targetFov - this.camera.fov) * (1 - Math.exp(-6 * dt));
      this.camera.updateProjectionMatrix();
    }

    const shake = this.trauma * this.trauma * 0.48;
    const sx = shake > 0.002 ? (Math.random() - 0.5) * shake * 2 : 0;
    const sy = shake > 0.002 ? (Math.random() - 0.5) * shake * 2 : 0;

    if (this.introTimer > 0) {
      const introElapsed = 3.2 - this.introTimer;
      if (introElapsed < 1.15) {
        // Dramatic side-3/4 view showing player smashing the train while police spots them!
        _camTargetPos.set(2.9 + sx, 3.6 + sy, 8.6);
        _camTargetLook.set(0.15, 1.4, -3.0);
      } else {
        // Smoothly swing behind both police officer and runner as the chase begins
        const sideBias = this.sim.lane === 1 ? -0.45 : 0.45;
        _camTargetPos.set(this.sim.x * 0.55 + sideBias + sx, 3.85 + sy, 9.45);
        _camTargetLook.set(this.sim.x * 0.35 + sideBias * 0.45, 1.3, -3.5);
      }
    } else {
      // Closer, lower-angle chase camera so the player character is large, clear, and unobstructed
      _camTargetPos.set(
        this.sim.x * 0.6 + sx,
        (isFlying ? this.sim.y + 3.15 : Math.max(3.85, this.sim.y * 0.55 + 3.95)) + sy,
        isFlying ? 9.1 : 8.4
      );
      _camTargetLook.set(this.sim.x * 0.4, Math.max(1.25, this.sim.y * 0.65 + 1.15), -9.0);
    }

    const k = 1 - Math.exp(-7.5 * dt);
    this.camera.position.lerp(_camTargetPos, k);
    _camCurrentLook.lerp(_camTargetLook, k);
    this.camera.lookAt(_camCurrentLook);
  }

  private updateParticles(dt: number) {
    let anyChange = false;
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const p = this.particles[i];
      if (!p.active) continue;
      anyChange = true;
      p.life += dt;
      if (p.life >= p.maxLife) {
        p.active = false;
        _mat4.makeTranslation(0, -100, 0);
        this.particleMesh.setMatrixAt(i, _mat4);
        continue;
      }
      p.vy -= 18 * dt;
      p.px += p.vx * dt;
      p.py += p.vy * dt;
      p.pz += p.vz * dt;
      const t = 1 - p.life / p.maxLife;
      _pos.set(p.px, p.py, p.pz);
      _euler.set(p.life * 6, p.life * 4.5, 0);
      _quat.setFromEuler(_euler);
      const sc = p.scale * t;
      _scl.set(sc, sc, sc);
      _mat4.compose(_pos, _quat, _scl);
      this.particleMesh.setMatrixAt(i, _mat4);
    }
    if (anyChange) {
      this.particleMesh.instanceMatrix.needsUpdate = true;
    }
  }

  private syncBodyState() {
    document.body.dataset.state = this.phase;
    document.body.dataset.character = this.selectedCharacter;
    document.body.dataset.skin = this.selectedSkin;
    document.body.dataset.map = this.selectedMap;
    document.body.dataset.purpleCoins = String(this.sim.purpleCoins);
    document.body.dataset.zakiActive = this.sim.zakiActive ? 'true' : 'false';
    document.body.dataset.zakiWalls = String(this.sim.zakiMagmaWallsSpawned);
    document.body.dataset.waterCharges = String(this.sim.waterCharges);
    document.body.dataset.umarActive = this.sim.umarActive ? 'true' : 'false';
    document.body.dataset.umarWalls = String(this.sim.umarIceWallsSpawned);
    document.body.dataset.fireCharges = String(this.sim.fireCharges);
    document.body.dataset.abilityActive = this.sim.abilityActive ? 'true' : 'false';
  }

  private emitHud(force: boolean) {
    const now = performance.now();
    if (!force && now - this.lastHudEmitMs < 80) return;
    this.lastHudEmitMs = now;
    const scoreInt = Math.round(this.sim.score);
    this.onHudUpdate({
      phase: this.phase,
      characterId: this.selectedCharacter,
      mapId: this.selectedMap,
      score: scoreInt,
      bestScore: Math.max(this.bestScore, scoreInt),
      distance: Math.floor(this.sim.distance),
      goldCoins: this.sim.goldCoins,
      totalCoins: this.totalCoins,
      unlockedIds: Array.from(this.unlockedIds),
      unlockedSkins: Array.from(this.unlockedSkins),
      unlockedBundles: Array.from(this.unlockedBundles),
      selectedSkin: this.selectedSkin,
      totalDistance: Math.floor(this.totalDistance),
      totalGemsCollected: Math.floor(this.totalGemsCollected),
      totalGoldCollected: Math.floor(this.totalGoldCollected),
      totalRuns: Math.floor(this.totalRuns),
      claimedAchievements: Array.from(this.claimedAchievements),
      bundleBannerVisible: this.bundleBannerTimer > 0,
      bundleBannerTitle: this.bundleBannerTitle,
      bundleBannerSub: this.bundleBannerSub,
      purpleCoins: this.sim.purpleCoins,
      fireCharges: this.sim.fireCharges,
      waterCharges: this.sim.waterCharges,
      zakiActive: this.sim.zakiActive,
      zakiBannerVisible: this.zakiBannerTimer > 0,
      zakiRetreatBannerVisible: this.zakiRetreatBannerTimer > 0,
      zakiMagmaWallsSpawned: this.sim.zakiMagmaWallsSpawned,
      magmaWallsBroken: this.sim.magmaWallsBroken,
      umarActive: this.sim.umarActive,
      umarBannerVisible: this.umarBannerTimer > 0,
      umarRetreatBannerVisible: this.umarRetreatBannerTimer > 0,
      umarIceWallsSpawned: this.sim.umarIceWallsSpawned,
      iceWallsBroken: this.sim.iceWallsBroken,
      abilityReady: isAbilityReady(this.sim),
      abilityActive: this.sim.abilityActive,
      abilityTimer: this.sim.abilityTimer,
      abilityDuration: this.sim.abilityDuration,
      smashedCount: this.sim.smashedCount,
      speedKmh: Math.round(this.speed * 3.1),
      muted: soundEngine.isMuted(),
      crashReason: this.crashReason,
    });
  }

  public dispose() {
    this.disposed = true;
    cancelAnimationFrame(this.frameId);
    window.clearTimeout(this.frameId);
    window.removeEventListener('keydown', this.handleKeyDown);
    window.removeEventListener('blur', this.handleBlur);
    window.removeEventListener('resize', this.handleResize);
    document.removeEventListener('visibilitychange', this.handleVisibility);
    const dom = this.renderer.domElement;
    dom.removeEventListener('pointerdown', this.handlePointerDown);
    dom.removeEventListener('pointerup', this.handlePointerUp);
    this.resizeObserver?.disconnect();
    this.textures.dispose();
    this.renderer.dispose();
    if (dom.parentNode === this.mount) {
      this.mount.removeChild(dom);
    }
  }
}
