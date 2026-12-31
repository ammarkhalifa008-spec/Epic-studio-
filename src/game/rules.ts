import { CharacterId, PURPLE_COINS_REQUIRED, getCharacter } from './characters';

export type LaneIndex = -1 | 0 | 1;
export type ObstacleKind =
  | 'low_barrier'
  | 'high_barrier'
  | 'train_static'
  | 'train_moving'
  | 'ice_wall'
  | 'magma_wall';
export type CoinKind = 'gold' | 'purple' | 'fire' | 'water';

export const LANE_WIDTH = 3.0;
export const LANES: readonly LaneIndex[] = [-1, 0, 1];

export const BASE_SPEED = 22.0;
export const MAX_SPEED = 52.0;
export const SPEED_RAMP_PER_SEC = 0.22;
export const SCORE_SPEED_DIVISOR = 700;
export const DASH_SPEED_MULT = 1.85;
export const EXTREME_SPEED_MULT = 1.55;
export const METEOR_SPEED_MULT = 1.72;
export const SLOW_TIME_SPEED_MULT = 0.52;
export const PAPPU_TELEPORT_INTERVAL_SEC = 2.0;
export const PAPPU_TELEPORT_DIST = 65;
export const PAPPU_BLAST_RANGE = 24;

export const GRAVITY = 42.0;
export const BASE_JUMP_VELOCITY = 14.8;
export const HAMZA_SUPER_JUMP_MULT = 1.32;
export const HAMZA_BASE_JUMP_MULT = 1.12;
export const TITAN_JUMP_MULT = 1.55;
export const SAAD_ROCKET_JUMP_MULT = 1.48;
export const SAMSUDDIN_BASE_JUMP_MULT = 1.24;
export const SAMSUDDIN_HIGH_JUMP_MULT = 1.72;
export const FAST_FALL_VELOCITY = -24.0;

export const FLY_HEIGHT = 5.4;
export const ROLL_DURATION = 0.68;
export const JUMP_BUFFER_SEC = 0.14;
export const ROLL_BUFFER_SEC = 0.14;
export const COYOTE_TIME_SEC = 0.08;

export const PLAYER_HALF_W = 0.42;
export const PLAYER_STAND_H = 1.75;
export const PLAYER_ROLL_H = 0.78;
export const PLAYER_HALF_D = 0.4;

export const MAGNET_RADIUS = 10.5;
export const TORNADO_RADIUS = 9.5;
export const COIN_STORM_RADIUS = 14.0;
export const MONEY_4X_MAGNET_RADIUS = 16.0;
export const EXTREME_MAGNET_RADIUS = 20.0;
export const MAGNET_PULL_SPEED = 24.0;
export const GOLD_COIN_SCORE = 10;
export const PURPLE_COIN_SCORE = 50;
export const FIRE_PICKUP_SCORE = 40;
export const WATER_PICKUP_SCORE = 40;
export const SMASH_SCORE = 120;
export const MAGMA_BREAK_SCORE = 200;
export const ICE_BREAK_SCORE = 250;

export const ZAKI_TRIGGER_SCORE = 2000;
export const ZAKI_MAX_MAGMA_WALLS = 3;
export const MAX_WATER_CHARGES = 3;

export const UMAR_TRIGGER_SCORE = 5000;
export const UMAR_MAX_ICE_WALLS = 3;
export const MAX_FIRE_CHARGES = 3;

export const TRAIN_RAMP_LENGTH = 5.6;
export const CAR_RAMP_LENGTH = 3.4;

export function getObstacleRampLength(kind: ObstacleKind, isHighway = false): number {
  if (kind !== 'train_static') return 0;
  return isHighway ? CAR_RAMP_LENGTH : TRAIN_RAMP_LENGTH;
}

export interface ObstacleBox {
  id: number;
  kind: ObstacleKind;
  lane: LaneIndex;
  x: number;
  z: number;
  width: number;
  height: number;
  depth: number;
  bottomY: number;
  speed: number;
  smashed: boolean;
  rampLength?: number;
}

export interface CoinItem {
  id: number;
  kind: CoinKind;
  lane: LaneIndex;
  x: number;
  y: number;
  z: number;
  collected: boolean;
}

export interface PlayerSimState {
  characterId: CharacterId;
  lane: LaneIndex;
  x: number;
  y: number;
  z: number;
  vy: number;
  grounded: boolean;
  coyoteTimer: number;
  rolling: boolean;
  rollTimer: number;
  jumpBufferTimer: number;
  rollBufferTimer: number;
  purpleCoins: number;
  fireCharges: number;
  waterCharges: number;
  zakiActive: boolean;
  zakiMagmaWallsSpawned: number;
  zakiRetreated: boolean;
  magmaWallsBroken: number;
  umarActive: boolean;
  umarIceWallsSpawned: number;
  umarRetreated: boolean;
  iceWallsBroken: number;
  abilityActive: boolean;
  abilityTimer: number;
  abilityDuration: number;
  distance: number;
  goldCoins: number;
  smashedCount: number;
  score: number;
  alive: boolean;
  comboCount: number;
  comboTimer: number;
}

export function laneToX(lane: LaneIndex): number {
  return lane * LANE_WIDTH;
}

export function clampLane(lane: number): LaneIndex {
  if (lane <= -1) return -1;
  if (lane >= 1) return 1;
  return 0;
}

export function createInitialPlayerState(characterId: CharacterId): PlayerSimState {
  return {
    characterId,
    lane: 0,
    x: 0,
    y: 0,
    z: 0,
    vy: 0,
    grounded: true,
    coyoteTimer: COYOTE_TIME_SEC,
    rolling: false,
    rollTimer: 0,
    jumpBufferTimer: 0,
    rollBufferTimer: 0,
    purpleCoins: 0,
    fireCharges: 0,
    waterCharges: 0,
    zakiActive: false,
    zakiMagmaWallsSpawned: 0,
    zakiRetreated: false,
    magmaWallsBroken: 0,
    umarActive: false,
    umarIceWallsSpawned: 0,
    umarRetreated: false,
    iceWallsBroken: 0,
    abilityActive: false,
    abilityTimer: 0,
    abilityDuration: getCharacter(characterId).durationSec,
    distance: 0,
    goldCoins: 0,
    smashedCount: 0,
    score: 0,
    alive: true,
    comboCount: 0,
    comboTimer: 0,
  };
}

export function canUnlockCharacter(
  characterId: CharacterId,
  unlockedIds: Set<CharacterId>,
  bankCoins: number
): boolean {
  if (unlockedIds.has(characterId)) return false;
  const spec = getCharacter(characterId);
  return spec.priceCoins > 0 && bankCoins >= spec.priceCoins;
}

export function updateZakiEncounter(state: PlayerSimState): boolean {
  if (!state.zakiActive && !state.zakiRetreated && state.score >= ZAKI_TRIGGER_SCORE) {
    state.zakiActive = true;
    return true;
  }
  return false;
}

export function shouldSpawnZakiMagmaWall(state: Pick<PlayerSimState, 'zakiActive' | 'zakiMagmaWallsSpawned'>): boolean {
  return state.zakiActive && state.zakiMagmaWallsSpawned < ZAKI_MAX_MAGMA_WALLS;
}

export function recordZakiMagmaWallSpawned(state: PlayerSimState): boolean {
  if (!state.zakiActive) return false;
  state.zakiMagmaWallsSpawned = Math.min(ZAKI_MAX_MAGMA_WALLS, state.zakiMagmaWallsSpawned + 1);
  return state.zakiMagmaWallsSpawned >= ZAKI_MAX_MAGMA_WALLS;
}

export function finishZakiRetreat(state: PlayerSimState): boolean {
  if (!state.zakiActive || state.zakiMagmaWallsSpawned < ZAKI_MAX_MAGMA_WALLS) return false;
  state.zakiActive = false;
  state.zakiRetreated = true;
  state.waterCharges = 0;
  return true;
}

export function updateUmarEncounter(state: PlayerSimState): boolean {
  if (!state.umarActive && !state.umarRetreated && !state.zakiActive && state.score >= UMAR_TRIGGER_SCORE) {
    state.umarActive = true;
    return true;
  }
  return false;
}

export function shouldSpawnUmarIceWall(state: Pick<PlayerSimState, 'umarActive' | 'umarIceWallsSpawned'>): boolean {
  return state.umarActive && state.umarIceWallsSpawned < UMAR_MAX_ICE_WALLS;
}

export function recordUmarIceWallSpawned(state: PlayerSimState): boolean {
  if (!state.umarActive) return false;
  state.umarIceWallsSpawned = Math.min(UMAR_MAX_ICE_WALLS, state.umarIceWallsSpawned + 1);
  return state.umarIceWallsSpawned >= UMAR_MAX_ICE_WALLS;
}

export function finishUmarRetreat(state: PlayerSimState): boolean {
  if (!state.umarActive || state.umarIceWallsSpawned < UMAR_MAX_ICE_WALLS) return false;
  state.umarActive = false;
  state.umarRetreated = true;
  state.fireCharges = 0;
  return true;
}

export function getTargetSpeed(
  elapsedSec: number,
  characterId: CharacterId,
  abilityActive: boolean,
  score = 0
): number {
  const timeBoost = Math.max(0, elapsedSec) * SPEED_RAMP_PER_SEC;
  const scoreBoost = Math.max(0, score) / SCORE_SPEED_DIVISOR;
  const ramped = Math.min(MAX_SPEED, BASE_SPEED + timeBoost + scoreBoost);
  const ability = getCharacter(characterId).abilityId;
  if (abilityActive && (ability === 'dash' || ability === 'pappu_og' || ability === 'fart_man')) {
    return ramped * DASH_SPEED_MULT;
  }
  if (abilityActive && ability === 'fire_storm') {
    return ramped * METEOR_SPEED_MULT;
  }
  if (abilityActive && (ability === 'galaxy_nova' || ability === 'tidal_wave')) {
    return ramped * EXTREME_SPEED_MULT;
  }
  if (abilityActive && ability === 'slow_time') {
    return ramped * SLOW_TIME_SPEED_MULT;
  }
  return ramped;
}

export function computePappuTeleportDist(abilityActive: boolean, characterId: CharacterId): number {
  if (!abilityActive) return 0;
  return getCharacter(characterId).abilityId === 'pappu_og' ? PAPPU_TELEPORT_DIST : 0;
}

export function getJumpVelocity(characterId: CharacterId, abilityActive: boolean): number {
  const ability = getCharacter(characterId).abilityId;
  if (ability === 'tidal_wave') {
    return BASE_JUMP_VELOCITY * (abilityActive ? TITAN_JUMP_MULT : HAMZA_BASE_JUMP_MULT);
  }
  if (ability === 'magnet_jump') {
    return BASE_JUMP_VELOCITY * (abilityActive ? HAMZA_SUPER_JUMP_MULT : HAMZA_BASE_JUMP_MULT);
  }
  if (ability === 'high_jump' || ability === 'pappu_og') {
    return BASE_JUMP_VELOCITY * (abilityActive ? SAMSUDDIN_HIGH_JUMP_MULT : SAMSUDDIN_BASE_JUMP_MULT);
  }
  if (ability === 'rocket_boots' && abilityActive) {
    return BASE_JUMP_VELOCITY * SAAD_ROCKET_JUMP_MULT;
  }
  if (ability === 'fart_man' && abilityActive) {
    return BASE_JUMP_VELOCITY * 1.15;
  }
  return BASE_JUMP_VELOCITY;
}

export function isAbilityReady(state: Pick<PlayerSimState, 'purpleCoins' | 'abilityActive'>): boolean {
  return !state.abilityActive && state.purpleCoins >= PURPLE_COINS_REQUIRED;
}

export function collectCoin(state: PlayerSimState, kind: CoinKind): boolean {
  if (!state.alive) return false;
  const ability = getCharacter(state.characterId).abilityId;
  const coinMult =
    state.abilityActive && (ability === 'galaxy_nova' || ability === 'tidal_wave')
      ? 5
      : state.abilityActive && (ability === 'money_4x' || ability === 'pappu_og')
        ? 50
        : state.abilityActive && ability === 'coin_storm'
          ? 3
          : state.abilityActive &&
              (ability === 'shield' || ability === 'fire_storm' || ability === 'fart_man')
            ? 2
            : 1;
  if (kind === 'gold') {
    state.goldCoins += coinMult;
    state.comboCount += 1;
    state.comboTimer = 1.6;
    state.score += GOLD_COIN_SCORE * coinMult;
    return true;
  }
  if (kind === 'fire') {
    state.score += FIRE_PICKUP_SCORE;
    state.fireCharges = Math.min(MAX_FIRE_CHARGES, state.fireCharges + 1);
    return true;
  }
  if (kind === 'water') {
    state.score += WATER_PICKUP_SCORE;
    state.waterCharges = Math.min(MAX_WATER_CHARGES, state.waterCharges + 1);
    return true;
  }
  state.score += PURPLE_COIN_SCORE;
  if (!state.abilityActive && state.purpleCoins < PURPLE_COINS_REQUIRED) {
    state.purpleCoins += 1;
  }
  return true;
}

export function didCollectCoinSwept(
  player: Pick<PlayerSimState, 'x' | 'y' | 'z' | 'rolling'>,
  prevX: number,
  prevY: number,
  prevZ: number,
  coin: Pick<CoinItem, 'x' | 'y' | 'z' | 'kind'>
): boolean {
  const isSpecial = coin.kind !== 'gold';
  const xPad = isSpecial ? 1.7 : 1.45;
  const zPad = isSpecial ? 1.6 : 1.35;
  const minZ = Math.min(prevZ, coin.z);
  const maxZ = Math.max(prevZ, coin.z);
  if (maxZ < player.z - zPad || minZ > player.z + zPad) return false;

  const minX = Math.min(prevX, coin.x);
  const maxX = Math.max(prevX, coin.x);
  if (maxX < player.x - xPad || minX > player.x + xPad) return false;

  const minY = Math.min(prevY, coin.y);
  const maxY = Math.max(prevY, coin.y);
  const playerMinY = player.y - 0.55;
  const playerMaxY = player.y + (player.rolling ? 1.65 : 2.45);
  return maxY >= playerMinY && minY <= playerMaxY;
}

export function tryActivateAbility(state: PlayerSimState): boolean {
  if (!state.alive || !isAbilityReady(state)) return false;
  const spec = getCharacter(state.characterId);
  state.purpleCoins = 0;
  state.abilityActive = true;
  state.abilityDuration = spec.durationSec;
  state.abilityTimer = spec.durationSec;
  state.rolling = false;
  state.rollTimer = 0;
  return true;
}

export function stepPlayerAbility(state: PlayerSimState, dt: number): boolean {
  if (!state.abilityActive) return false;
  state.abilityTimer = Math.max(0, state.abilityTimer - dt);
  if (state.abilityTimer <= 0) {
    state.abilityActive = false;
    state.abilityTimer = 0;
    return true;
  }
  return false;
}

export function computeRunnerScore(distance: number, goldCoins: number, smashedCount: number, purpleBonus = 0): number {
  return Math.floor(distance) + goldCoins * GOLD_COIN_SCORE + smashedCount * SMASH_SCORE + purpleBonus;
}

export function getPlayerBounds(state: Pick<PlayerSimState, 'x' | 'y' | 'z' | 'rolling'>) {
  const height = state.rolling ? PLAYER_ROLL_H : PLAYER_STAND_H;
  return {
    minX: state.x - PLAYER_HALF_W,
    maxX: state.x + PLAYER_HALF_W,
    minY: state.y,
    maxY: state.y + height,
    minZ: state.z - PLAYER_HALF_D,
    maxZ: state.z + PLAYER_HALF_D,
  };
}

export function intersectsObstacle(
  player: Pick<PlayerSimState, 'x' | 'y' | 'z' | 'rolling'>,
  obs: Pick<ObstacleBox, 'x' | 'z' | 'width' | 'height' | 'depth' | 'bottomY' | 'smashed'>
): boolean {
  if (obs.smashed) return false;
  const p = getPlayerBounds(player);
  const hw = obs.width * 0.5;
  const hd = obs.depth * 0.5;
  const oMinX = obs.x - hw;
  const oMaxX = obs.x + hw;
  const oMinY = obs.bottomY;
  const oMaxY = obs.bottomY + obs.height;
  const oMinZ = obs.z - hd;
  const oMaxZ = obs.z + hd;

  return (
    p.minX < oMaxX &&
    p.maxX > oMinX &&
    p.minY < oMaxY &&
    p.maxY > oMinY &&
    p.minZ < oMaxZ &&
    p.maxZ > oMinZ
  );
}

export type CollisionOutcome = 'none' | 'smash' | 'melt_ice' | 'cool_magma' | 'phase' | 'crash';

export function resolveObstacleCollision(
  state: PlayerSimState,
  obs: ObstacleBox
): CollisionOutcome {
  const ability = getCharacter(state.characterId).abilityId;

  // Galaxy Nova, Tidal Wave & Pappu OG obliterate ALL obstacles, trains/cars, magma & Umar's ice walls across ALL 3 lanes (24m ahead for Pappu OG, 18m for Nova/Wave)!
  const megaBlastAhead = ability === 'pappu_og' ? PAPPU_BLAST_RANGE : 18;
  if (
    state.abilityActive &&
    (ability === 'galaxy_nova' || ability === 'tidal_wave' || ability === 'pappu_og') &&
    !obs.smashed &&
    obs.z < state.z + 4 &&
    obs.z > state.z - megaBlastAhead
  ) {
    obs.smashed = true;
    state.smashedCount += 1;
    if (obs.kind === 'ice_wall') {
      state.iceWallsBroken += 1;
      state.score += ICE_BREAK_SCORE;
      return 'melt_ice';
    }
    if (obs.kind === 'magma_wall') {
      state.magmaWallsBroken += 1;
      state.score += MAGMA_BREAK_SCORE;
      return 'cool_magma';
    }
    state.score += SMASH_SCORE;
    return 'smash';
  }

  // Fire Storm blazes through obstacles, trains/cars, and melts Ice Walls across ALL 3 lanes up to 14m ahead!
  if (
    state.abilityActive &&
    ability === 'fire_storm' &&
    !obs.smashed &&
    obs.z < state.z + 2.5 &&
    obs.z > state.z - 14
  ) {
    obs.smashed = true;
    state.smashedCount += 1;
    if (obs.kind === 'ice_wall') {
      state.iceWallsBroken += 1;
      state.score += ICE_BREAK_SCORE;
      return 'melt_ice';
    }
    if (obs.kind === 'magma_wall') {
      state.magmaWallsBroken += 1;
      state.score += MAGMA_BREAK_SCORE;
      return 'cool_magma';
    }
    state.score += SMASH_SCORE;
    return 'smash';
  }

  // Tornado blasts away obstacles across ALL 3 lanes as they approach within 5.6m!
  if (
    state.abilityActive &&
    ability === 'tornado' &&
    !obs.smashed &&
    Math.abs(obs.z - state.z) < 5.6
  ) {
    obs.smashed = true;
    state.smashedCount += 1;
    state.score += SMASH_SCORE;
    return 'smash';
  }

  // Thunder Bolt zaps obstacles ahead in the current lane!
  if (
    state.abilityActive &&
    ability === 'thunder' &&
    !obs.smashed &&
    Math.abs(obs.x - state.x) < 1.8 &&
    obs.z < state.z + 1 &&
    obs.z > state.z - 16
  ) {
    obs.smashed = true;
    state.smashedCount += 1;
    state.score += SMASH_SCORE;
    return 'smash';
  }

  if (!intersectsObstacle(state, obs)) return 'none';

  if (state.abilityActive && (ability === 'invisible' || ability === 'pappu_og')) {
    return 'phase';
  }
  if (obs.kind === 'ice_wall' && state.fireCharges > 0) {
    state.fireCharges -= 1;
    obs.smashed = true;
    state.iceWallsBroken += 1;
    state.smashedCount += 1;
    state.score += ICE_BREAK_SCORE;
    return 'melt_ice';
  }
  if (obs.kind === 'magma_wall' && state.waterCharges > 0) {
    state.waterCharges -= 1;
    obs.smashed = true;
    state.magmaWallsBroken += 1;
    state.smashedCount += 1;
    state.score += MAGMA_BREAK_SCORE;
    return 'cool_magma';
  }
  if (
    state.abilityActive &&
    (ability === 'dash' ||
      ability === 'shield' ||
      ability === 'tornado' ||
      ability === 'thunder' ||
      ability === 'galaxy_nova' ||
      ability === 'tidal_wave' ||
      ability === 'fire_storm' ||
      ability === 'fart_man')
  ) {
    obs.smashed = true;
    state.smashedCount += 1;
    if (obs.kind === 'ice_wall') {
      state.iceWallsBroken += 1;
      state.score += ICE_BREAK_SCORE;
      return 'melt_ice';
    }
    if (obs.kind === 'magma_wall') {
      state.magmaWallsBroken += 1;
      state.score += MAGMA_BREAK_SCORE;
      return 'cool_magma';
    }
    state.score += SMASH_SCORE;
    return 'smash';
  }
  // Static trains & parked cars with front boarding ramps let the player run smoothly onto the roof!
  if (obs.kind === 'train_static' && obs.rampLength && obs.rampLength > 0) {
    const frontZ = obs.z + obs.depth * 0.5;
    if (
      state.z >= frontZ - 1.25 &&
      Math.abs(state.x - obs.x) < obs.width * 0.5 + PLAYER_HALF_W
    ) {
      return 'phase';
    }
  }
  // Stepping/landing on top of a car or train roof never kills the player!
  if (
    (obs.kind === 'train_static' || obs.kind === 'train_moving') &&
    state.y >= obs.bottomY + obs.height - 1.1
  ) {
    return 'phase';
  }
  if (
    state.abilityActive &&
    (ability === 'fly' || ability === 'galaxy_nova' || ability === 'pappu_og') &&
    state.y > obs.bottomY + obs.height - 0.8
  ) {
    return 'phase';
  }
  return 'crash';
}

export function getSupportSurfaceY(
  player: Pick<PlayerSimState, 'x' | 'y' | 'z'>,
  obstacles: readonly Pick<
    ObstacleBox,
    'kind' | 'x' | 'z' | 'width' | 'height' | 'depth' | 'bottomY' | 'smashed' | 'rampLength'
  >[]
): number {
  let supportY = 0;
  for (const obs of obstacles) {
    if (obs.smashed) continue;
    if (obs.kind !== 'train_static' && obs.kind !== 'train_moving') continue;
    const hw = obs.width * 0.5 + PLAYER_HALF_W * 0.85;
    if (Math.abs(player.x - obs.x) >= hw) continue;
    const roofY = obs.bottomY + obs.height;
    const hd = obs.depth * 0.5 + PLAYER_HALF_D;

    // Flat roof surface
    if (Math.abs(player.z - obs.z) < hd && player.y >= roofY - 1.1 && roofY > supportY) {
      supportY = roofY;
    }

    // Sloped front boarding ramp for static trains / parked cars
    const rampLen = obs.rampLength ?? 0;
    if (obs.kind === 'train_static' && rampLen > 0) {
      const frontZ = obs.z + obs.depth * 0.5;
      const rampStartZ = frontZ + rampLen;
      if (player.z <= rampStartZ + PLAYER_HALF_D * 0.5 && player.z >= frontZ - PLAYER_HALF_D) {
        const t = Math.max(0, Math.min(1, (rampStartZ - player.z) / rampLen));
        const rampY = t * roofY;
        if (player.y >= rampY - 1.25 && rampY > supportY) {
          supportY = rampY;
        }
      }
    }
  }
  return supportY;
}

export function stepVerticalPhysics(
  state: PlayerSimState,
  dt: number,
  groundY = 0
): {
  jumped: boolean;
  landed: boolean;
  startedRoll: boolean;
} {
  let jumped = false;
  let landed = false;
  let startedRoll = false;
  const ability = getCharacter(state.characterId).abilityId;

  if (state.jumpBufferTimer > 0) state.jumpBufferTimer = Math.max(0, state.jumpBufferTimer - dt);
  if (state.rollBufferTimer > 0) state.rollBufferTimer = Math.max(0, state.rollBufferTimer - dt);

  if (
    state.abilityActive &&
    (ability === 'fly' || ability === 'galaxy_nova' || ability === 'pappu_og')
  ) {
    const targetY = FLY_HEIGHT;
    state.y += (targetY - state.y) * (1 - Math.exp(-7 * dt));
    state.vy = 0;
    state.grounded = false;
    state.rolling = false;
    state.rollTimer = 0;
    return { jumped: false, landed: false, startedRoll: false };
  }

  // If player stepped off the back or side of a car/train roof, drop smoothly with gravity
  if (state.grounded && state.y > groundY + 0.05) {
    state.grounded = false;
  }

  if (state.grounded) {
    state.y = groundY;
    state.coyoteTimer = COYOTE_TIME_SEC;
  } else {
    state.coyoteTimer = Math.max(0, state.coyoteTimer - dt);
  }

  if (state.jumpBufferTimer > 0 && state.coyoteTimer > 0) {
    state.vy = getJumpVelocity(state.characterId, state.abilityActive);
    state.grounded = false;
    state.coyoteTimer = 0;
    state.jumpBufferTimer = 0;
    state.rolling = false;
    state.rollTimer = 0;
    jumped = true;
  }

  if (state.rollBufferTimer > 0) {
    if (state.grounded) {
      state.rolling = true;
      state.rollTimer = ROLL_DURATION;
      state.rollBufferTimer = 0;
      startedRoll = true;
    } else if (state.vy > FAST_FALL_VELOCITY) {
      state.vy = FAST_FALL_VELOCITY;
      state.rolling = true;
      state.rollTimer = ROLL_DURATION;
      state.rollBufferTimer = 0;
      startedRoll = true;
    }
  }

  if (state.rolling) {
    state.rollTimer -= dt;
    if (state.rollTimer <= 0) {
      state.rolling = false;
      state.rollTimer = 0;
    }
  }

  if (!state.grounded) {
    state.vy -= GRAVITY * dt;
    state.y += state.vy * dt;
    if (state.y <= groundY) {
      state.y = groundY;
      state.vy = 0;
      state.grounded = true;
      landed = true;
    }
  } else if (state.y < groundY) {
    // Gently step onto the top of a car/train lip
    state.y = groundY;
    state.vy = 0;
  }

  return { jumped, landed, startedRoll };
}

export function shouldMagnetAttract(
  player: Pick<PlayerSimState, 'characterId' | 'abilityActive' | 'x' | 'y' | 'z'>,
  coin: Pick<CoinItem, 'x' | 'y' | 'z' | 'collected'>
): boolean {
  if (coin.collected || !player.abilityActive) return false;
  const ability = getCharacter(player.characterId).abilityId;
  let radius = 0;
  if (ability === 'galaxy_nova' || ability === 'tidal_wave' || ability === 'pappu_og')
    radius = EXTREME_MAGNET_RADIUS;
  else if (ability === 'money_4x') radius = MONEY_4X_MAGNET_RADIUS;
  else if (ability === 'magnet_jump') radius = MAGNET_RADIUS;
  else if (ability === 'tornado') radius = TORNADO_RADIUS;
  else if (ability === 'coin_storm') radius = COIN_STORM_RADIUS;
  if (radius <= 0) return false;
  const dx = coin.x - player.x;
  const dy = coin.y - (player.y + 1.0);
  const dz = coin.z - player.z;
  return dx * dx + dy * dy + dz * dz <= radius * radius;
}

export function getObstacleDimensions(
  kind: ObstacleKind,
  isHighway = false
): {
  width: number;
  height: number;
  depth: number;
  bottomY: number;
  movingSpeed: number;
} {
  switch (kind) {
    case 'low_barrier':
      return { width: 2.25, height: 1.08, depth: 0.55, bottomY: 0, movingSpeed: 0 };
    case 'high_barrier':
      return { width: 2.4, height: 1.65, depth: 0.65, bottomY: 1.15, movingSpeed: 0 };
    case 'train_static':
      if (isHighway) {
        return { width: 2.18, height: 1.85, depth: 5.2, bottomY: 0, movingSpeed: 0 };
      }
      return { width: 2.38, height: 3.35, depth: 11.8, bottomY: 0, movingSpeed: 0 };
    case 'train_moving':
      if (isHighway) {
        return { width: 2.18, height: 1.85, depth: 5.2, bottomY: 0, movingSpeed: 14.5 };
      }
      return { width: 2.38, height: 3.35, depth: 11.8, bottomY: 0, movingSpeed: 10.5 };
    case 'ice_wall':
      return { width: 2.68, height: 3.2, depth: 0.95, bottomY: 0, movingSpeed: 0 };
    case 'magma_wall':
      return { width: 2.68, height: 3.0, depth: 0.95, bottomY: 0, movingSpeed: 0 };
  }
}

export interface SpawnPatternObstacle {
  lane: LaneIndex;
  kind: ObstacleKind;
  zOffset: number;
}

export interface SpawnPatternCoin {
  lane: LaneIndex;
  kind: CoinKind;
  y: number;
  zOffset: number;
}

export interface SpawnPattern {
  obstacles: SpawnPatternObstacle[];
  coins: SpawnPatternCoin[];
  length: number;
  villainWall?: 'ice' | 'magma';
}

export function buildChunkPattern(
  chunkIndex: number,
  elapsedSec: number,
  rng: () => number,
  needsPurpleBoost: boolean,
  umarSpawning = false,
  zakiSpawning = false
): SpawnPattern {
  const obstacles: SpawnPatternObstacle[] = [];
  const coins: SpawnPatternCoin[] = [];

  if (chunkIndex === 0) {
    coins.push(
      { lane: 0, kind: 'gold', y: 1.05, zOffset: 0 },
      { lane: 0, kind: 'gold', y: 1.05, zOffset: -3.2 },
      { lane: 0, kind: 'gold', y: 1.05, zOffset: -6.4 },
      { lane: 0, kind: 'purple', y: 1.35, zOffset: -10.5 }
    );
    obstacles.push({ lane: -1, kind: 'low_barrier', zOffset: -16 });
    return { obstacles, coins, length: 24 };
  }

  const pickLane = (): LaneIndex => LANES[Math.floor(rng() * 3) % 3];
  const openLane: LaneIndex = pickLane();
  const otherLanes: LaneIndex[] = LANES.filter((l) => l !== openLane);

  if (umarSpawning && chunkIndex % 2 === 1) {
    const fireLane = pickLane();
    coins.push({
      lane: fireLane,
      kind: 'fire',
      y: 1.35,
      zOffset: -2.5,
    });
    coins.push(
      { lane: fireLane, kind: 'gold', y: 1.05, zOffset: -6.2 },
      { lane: fireLane, kind: 'gold', y: 1.05, zOffset: -9.4 }
    );
    for (const l of LANES) {
      obstacles.push({
        lane: l,
        kind: 'ice_wall',
        zOffset: -18,
      });
    }
    if (needsPurpleBoost || rng() < 0.5) {
      coins.push({
        lane: openLane,
        kind: 'purple',
        y: 1.4,
        zOffset: -23,
      });
    }
    return { obstacles, coins, length: 29, villainWall: 'ice' };
  }

  if (zakiSpawning && chunkIndex % 2 === 1) {
    const waterLane = openLane;
    coins.push({
      lane: waterLane,
      kind: 'water',
      y: 1.35,
      zOffset: -2.5,
    });
    coins.push(
      { lane: waterLane, kind: 'gold', y: 1.05, zOffset: -6.2 },
      { lane: waterLane, kind: 'gold', y: 1.05, zOffset: -9.4 }
    );
    // Block 2 lanes with glowing Magma Walls, leaving 1 lane open to dodge or cool!
    for (const l of otherLanes) {
      obstacles.push({
        lane: l,
        kind: 'magma_wall',
        zOffset: -18,
      });
    }
    if (needsPurpleBoost || rng() < 0.5) {
      coins.push({
        lane: waterLane,
        kind: 'purple',
        y: 1.4,
        zOffset: -23,
      });
    }
    return { obstacles, coins, length: 29, villainWall: 'magma' };
  }

  const allowMovingTrains = elapsedSec > 8;
  const doubleBlockChance = Math.min(0.82, 0.35 + elapsedSec * 0.01);

  const chooseObstacleKind = (allowTrain: boolean): ObstacleKind => {
    const r = rng();
    if (allowTrain && r > 0.56) {
      return allowMovingTrains && rng() > 0.52 ? 'train_moving' : 'train_static';
    }
    return r > 0.28 ? 'low_barrier' : 'high_barrier';
  };

  const b1Lane = otherLanes[0];
  const b1Kind = chooseObstacleKind(true);
  obstacles.push({ lane: b1Lane, kind: b1Kind, zOffset: -6 });

  if (rng() < doubleBlockChance) {
    const b2Lane = otherLanes[1];
    const b2Kind = chooseObstacleKind(b1Kind !== 'train_moving');
    obstacles.push({ lane: b2Lane, kind: b2Kind, zOffset: b2Kind.startsWith('train') ? -7.5 : -6 });
  }

  if (rng() > 0.55) {
    const openObsKind: ObstacleKind = rng() > 0.45 ? 'low_barrier' : 'high_barrier';
    obstacles.push({ lane: openLane, kind: openObsKind, zOffset: -17 });
    if (openObsKind === 'low_barrier') {
      coins.push(
        { lane: openLane, kind: 'gold', y: 1.05, zOffset: -13.5 },
        { lane: openLane, kind: 'gold', y: 2.35, zOffset: -17 },
        { lane: openLane, kind: 'gold', y: 1.05, zOffset: -20.5 }
      );
    } else {
      coins.push(
        { lane: openLane, kind: 'gold', y: 0.72, zOffset: -14 },
        { lane: openLane, kind: 'gold', y: 0.72, zOffset: -17 },
        { lane: openLane, kind: 'gold', y: 0.72, zOffset: -20 }
      );
    }
  } else {
    for (let i = 0; i < 4; i++) {
      coins.push({
        lane: openLane,
        kind: 'gold',
        y: 1.05,
        zOffset: -2 - i * 3.1,
      });
    }
  }

  if (chunkIndex % 2 === 1) {
    const skyLane = pickLane();
    for (let i = 0; i < 4; i++) {
      coins.push({
        lane: skyLane,
        kind: 'gold',
        y: FLY_HEIGHT,
        zOffset: -3 - i * 3.0,
      });
    }
  }

  const spawnPurple = needsPurpleBoost || chunkIndex % 2 === 0 || rng() < 0.48;
  if (spawnPurple) {
    coins.push({
      lane: openLane,
      kind: 'purple',
      y: 1.4,
      zOffset: -9.5,
    });
  }

  const length = b1Kind.startsWith('train') ? 30 : 25;
  return { obstacles, coins, length };
}
