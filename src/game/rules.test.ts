import test from 'node:test';
import assert from 'node:assert/strict';
import {
  CHARACTERS,
  FREE_CHARACTER_IDS,
  PURPLE_COINS_REQUIRED,
} from './characters';
import {
  BASE_JUMP_VELOCITY,
  DASH_SPEED_MULT,
  ICE_BREAK_SCORE,
  MAGMA_BREAK_SCORE,
  PAPPU_TELEPORT_DIST,
  SAAD_ROCKET_JUMP_MULT,
  SAMSUDDIN_BASE_JUMP_MULT,
  SAMSUDDIN_HIGH_JUMP_MULT,
  SLOW_TIME_SPEED_MULT,
  TITAN_JUMP_MULT,
  UMAR_MAX_ICE_WALLS,
  UMAR_TRIGGER_SCORE,
  ZAKI_MAX_MAGMA_WALLS,
  ZAKI_TRIGGER_SCORE,
  buildChunkPattern,
  canUnlockCharacter,
  collectCoin,
  computePappuTeleportDist,
  createInitialPlayerState,
  didCollectCoinSwept,
  finishUmarRetreat,
  finishZakiRetreat,
  getJumpVelocity,
  getObstacleDimensions,
  getObstacleRampLength,
  getSupportSurfaceY,
  getTargetSpeed,
  isAbilityReady,
  recordUmarIceWallSpawned,
  recordZakiMagmaWallSpawned,
  resolveObstacleCollision,
  TRAIN_RAMP_LENGTH,
  shouldMagnetAttract,
  shouldSpawnUmarIceWall,
  shouldSpawnZakiMagmaWall,
  stepVerticalPhysics,
  tryActivateAbility,
  updateUmarEncounter,
  updateZakiEncounter,
} from './rules';

test('only Ammar, Hamza, Farhan, Aban, and Ahmed are free; 36 others cost coins (incl. Chuha at 7000 & Pappu The OG at 80000)', () => {
  assert.deepEqual(FREE_CHARACTER_IDS, ['ammar', 'hamza', 'farhan', 'aban', 'ahmed']);
  assert.equal(CHARACTERS.length, 41);
  const paid = CHARACTERS.filter((c) => c.priceCoins > 0);
  assert.equal(paid.length, 36);

  const highPriced = [
    'omar',
    'ali',
    'rayyan',
    'rehan',
    'daniyal',
    'ayan',
    'rafik',
    'samsuddin',
    'usman',
    'faizan',
    'imran',
    'salman',
    'arham',
    'zaid',
    'hasan',
    'sohail',
    'junaid',
    'faisal',
    'wasim',
    'adnan',
    'kabir',
    'kamran',
    'nabeel',
    'rizwan',
    'shakir',
    'taha',
    'uzair',
    'waqar',
    'yash',
    'musa',
    'pappu_og',
  ];
  for (const id of highPriced) {
    const c = CHARACTERS.find((item) => item.id === id);
    assert.ok(c, `expected character ${id}`);
    assert.ok(c.priceCoins >= 1000, `expected ${id} to have high price (>= 1000)`);
  }

  const unlocked = new Set(FREE_CHARACTER_IDS);
  assert.equal(canUnlockCharacter('omar', unlocked, 999), false);
  assert.equal(canUnlockCharacter('omar', unlocked, 1000), true);
  assert.equal(canUnlockCharacter('ayan', unlocked, 1999), false);
  assert.equal(canUnlockCharacter('ayan', unlocked, 2000), true);
  assert.equal(canUnlockCharacter('samsuddin', unlocked, 2199), false);
  assert.equal(canUnlockCharacter('samsuddin', unlocked, 2200), true);
  assert.equal(canUnlockCharacter('usman', unlocked, 2399), false);
  assert.equal(canUnlockCharacter('usman', unlocked, 2400), true);
  assert.equal(canUnlockCharacter('rafik', unlocked, 2499), false);
  assert.equal(canUnlockCharacter('rafik', unlocked, 2500), true);
  assert.equal(canUnlockCharacter('musa', unlocked, 6999), false);
  assert.equal(canUnlockCharacter('musa', unlocked, 7000), true);
  assert.equal(canUnlockCharacter('pappu_og', unlocked, 79999), false);
  assert.equal(canUnlockCharacter('pappu_og', unlocked, 80000), true);
  assert.equal(canUnlockCharacter('zain', unlocked, 399), false);
  assert.equal(canUnlockCharacter('zain', unlocked, 400), true);
  assert.equal(canUnlockCharacter('ammar', unlocked, 5000), false);
  assert.equal(getJumpVelocity('samsuddin', true), BASE_JUMP_VELOCITY * SAMSUDDIN_HIGH_JUMP_MULT);
  assert.equal(getJumpVelocity('pappu_og', false), BASE_JUMP_VELOCITY * SAMSUDDIN_BASE_JUMP_MULT);
  assert.equal(getJumpVelocity('pappu_og', true), BASE_JUMP_VELOCITY * SAMSUDDIN_HIGH_JUMP_MULT);
});

test('all 41 characters require 3 purple coins to activate ability', () => {
  for (const spec of CHARACTERS) {
    const state = createInitialPlayerState(spec.id);
    assert.equal(isAbilityReady(state), false);
    collectCoin(state, 'purple');
    collectCoin(state, 'purple');
    collectCoin(state, 'purple');
    assert.equal(state.purpleCoins, PURPLE_COINS_REQUIRED);
    assert.equal(tryActivateAbility(state), true);
    assert.equal(state.abilityActive, true);
    assert.equal(state.purpleCoins, 0);
  }
});

test('Ahmed Tornado blasts nearby obstacles across all lanes and pulls coins', () => {
  const ahmed = createInitialPlayerState('ahmed');
  for (let i = 0; i < 3; i++) collectCoin(ahmed, 'purple');
  tryActivateAbility(ahmed);

  const sideObs = {
    id: 1,
    kind: 'low_barrier' as const,
    lane: 1 as const,
    x: 3,
    z: -4,
    width: 2.25,
    height: 1.08,
    depth: 0.55,
    bottomY: 0,
    speed: 0,
    smashed: false,
  };
  assert.equal(resolveObstacleCollision(ahmed, sideObs), 'smash');
  assert.equal(sideObs.smashed, true);
  assert.equal(shouldMagnetAttract(ahmed, { x: 3, y: 1, z: -5, collected: false }), true);
});

test('Saad rocket boots jump higher, Tariq Fire Storm blazes & melts ice, Yusuf zaps ahead, Zain slows', () => {
  const saad = createInitialPlayerState('saad');
  for (let i = 0; i < 3; i++) collectCoin(saad, 'purple');
  tryActivateAbility(saad);
  assert.equal(getJumpVelocity('saad', true), BASE_JUMP_VELOCITY * SAAD_ROCKET_JUMP_MULT);

  const tariq = createInitialPlayerState('tariq');
  const tariqBaseSpd = getTargetSpeed(6, 'tariq', false);
  for (let i = 0; i < 3; i++) collectCoin(tariq, 'purple');
  tryActivateAbility(tariq);
  collectCoin(tariq, 'gold');
  assert.equal(tariq.goldCoins, 2);
  assert.ok(getTargetSpeed(6, 'tariq', true) > tariqBaseSpd * 1.5);
  const iceWall = {
    id: 99,
    kind: 'ice_wall' as const,
    lane: 1 as const,
    x: 3,
    z: -10,
    width: 2.68,
    height: 3.2,
    depth: 0.95,
    bottomY: 0,
    speed: 0,
    smashed: false,
  };
  assert.equal(resolveObstacleCollision(tariq, iceWall), 'melt_ice');
  assert.equal(iceWall.smashed, true);

  const yusuf = createInitialPlayerState('yusuf');
  for (let i = 0; i < 3; i++) collectCoin(yusuf, 'purple');
  tryActivateAbility(yusuf);
  const aheadObs = {
    id: 2,
    kind: 'train_static' as const,
    lane: 0 as const,
    x: 0,
    z: -12,
    width: 2.38,
    height: 3.35,
    depth: 11.8,
    bottomY: 0,
    speed: 0,
    smashed: false,
  };
  assert.equal(resolveObstacleCollision(yusuf, aheadObs), 'smash');

  const zain = createInitialPlayerState('zain');
  const baseSpd = getTargetSpeed(6, 'zain', false);
  for (let i = 0; i < 3; i++) collectCoin(zain, 'purple');
  tryActivateAbility(zain);
  assert.ok(Math.abs(getTargetSpeed(6, 'zain', true) - baseSpd * SLOW_TIME_SPEED_MULT) < 0.001);
});

test('Umar triggers at 5000 points, spawns no fire beforehand, and fire melts ice walls', () => {
  const state = createInitialPlayerState('ammar');
  state.score = UMAR_TRIGGER_SCORE;
  assert.equal(updateUmarEncounter(state), true);
  assert.equal(state.umarActive, true);

  let seed = 99;
  const rng = () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };
  const pre = buildChunkPattern(2, 10, rng, false, false);
  assert.equal(pre.coins.some((c) => c.kind === 'fire'), false);

  const wall = {
    id: 10,
    kind: 'ice_wall' as const,
    lane: 0 as const,
    x: 0,
    z: 0,
    width: 2.68,
    height: 3.2,
    depth: 0.95,
    bottomY: 0,
    speed: 0,
    smashed: false,
  };
  collectCoin(state, 'fire');
  const before = state.score;
  assert.equal(resolveObstacleCollision(state, wall), 'melt_ice');
  assert.equal(state.score, before + ICE_BREAK_SCORE);
});

test('new high-price characters inherit full ability physics via abilityId', () => {
  const omar = createInitialPlayerState('omar');
  for (let i = 0; i < 3; i++) collectCoin(omar, 'purple');
  const baseOmar = getTargetSpeed(6, 'omar', false);
  tryActivateAbility(omar);
  assert.ok(getTargetSpeed(6, 'omar', true) > baseOmar);

  const ayan = createInitialPlayerState('ayan');
  const baseAyan = getTargetSpeed(6, 'ayan', false);
  for (let i = 0; i < 3; i++) collectCoin(ayan, 'purple');
  tryActivateAbility(ayan);
  assert.ok(Math.abs(getTargetSpeed(6, 'ayan', true) - baseAyan * SLOW_TIME_SPEED_MULT) < 0.001);

  const ali = createInitialPlayerState('ali');
  for (let i = 0; i < 3; i++) collectCoin(ali, 'purple');
  tryActivateAbility(ali);
  collectCoin(ali, 'gold');
  assert.equal(ali.goldCoins, 2);

  const rehan = createInitialPlayerState('rehan');
  for (let i = 0; i < 3; i++) collectCoin(rehan, 'purple');
  tryActivateAbility(rehan);
  assert.equal(shouldMagnetAttract(rehan, { x: 3, y: 1, z: -8, collected: false }), true);
});

test('Ammar Galaxy Nova, Hamza Tidal Wave (water), and Rafik 50x Coins work properly', () => {
  const ammar = createInitialPlayerState('ammar');
  for (let i = 0; i < 3; i++) collectCoin(ammar, 'purple');
  tryActivateAbility(ammar);
  collectCoin(ammar, 'gold');
  assert.equal(ammar.goldCoins, 5);
  assert.equal(shouldMagnetAttract(ammar, { x: 3, y: 1, z: -18, collected: false }), true);
  const iceWall = {
    id: 50,
    kind: 'ice_wall' as const,
    lane: 1 as const,
    x: 3,
    z: -14,
    width: 2.68,
    height: 3.2,
    depth: 0.95,
    bottomY: 0,
    speed: 0,
    smashed: false,
  };
  assert.equal(resolveObstacleCollision(ammar, iceWall), 'melt_ice');
  assert.equal(ammar.iceWallsBroken, 1);

  const hamza = createInitialPlayerState('hamza');
  for (let i = 0; i < 3; i++) collectCoin(hamza, 'purple');
  tryActivateAbility(hamza);
  assert.equal(hamza.abilityDuration, 7);
  collectCoin(hamza, 'gold');
  assert.equal(hamza.goldCoins, 5);
  assert.equal(getJumpVelocity('hamza', true), BASE_JUMP_VELOCITY * TITAN_JUMP_MULT);
  const train = {
    id: 51,
    kind: 'train_static' as const,
    lane: -1 as const,
    x: -3,
    z: -15,
    width: 2.38,
    height: 3.35,
    depth: 11.8,
    bottomY: 0,
    speed: 0,
    smashed: false,
  };
  assert.equal(resolveObstacleCollision(hamza, train), 'smash');

  const rafik = createInitialPlayerState('rafik');
  for (let i = 0; i < 3; i++) collectCoin(rafik, 'purple');
  tryActivateAbility(rafik);
  assert.equal(rafik.abilityDuration, 10);
  assert.equal(rafik.abilityTimer, 10);
  collectCoin(rafik, 'gold');
  assert.equal(rafik.goldCoins, 50);
  assert.equal(shouldMagnetAttract(rafik, { x: 3, y: 1, z: -14, collected: false }), true);
  assert.equal(
    resolveObstacleCollision(rafik, {
      id: 77,
      kind: 'ice_wall',
      lane: -1,
      x: -3,
      z: -12,
      width: 2.68,
      height: 3.2,
      depth: 0.95,
      bottomY: 0,
      speed: 0,
      smashed: false,
    }),
    'none'
  );
  assert.equal(
    resolveObstacleCollision(rafik, {
      id: 78,
      kind: 'train_static',
      lane: 0,
      x: 0,
      z: 0,
      width: 2.38,
      height: 3.35,
      depth: 11.8,
      bottomY: 0,
      speed: 0,
      smashed: false,
    }),
    'crash'
  );

  const pappu = createInitialPlayerState('pappu_og');
  for (let i = 0; i < 3; i++) collectCoin(pappu, 'purple');
  assert.equal(computePappuTeleportDist(false, 'pappu_og'), 0);
  tryActivateAbility(pappu);
  assert.equal(pappu.abilityDuration, 15);
  assert.equal(computePappuTeleportDist(true, 'pappu_og'), PAPPU_TELEPORT_DIST);
  assert.equal(computePappuTeleportDist(true, 'ammar'), 0);
  collectCoin(pappu, 'gold');
  assert.equal(pappu.goldCoins, 50);
  assert.equal(shouldMagnetAttract(pappu, { x: 3, y: 1, z: -18, collected: false }), true);
  assert.equal(
    resolveObstacleCollision(pappu, {
      id: 90,
      kind: 'ice_wall',
      lane: -1,
      x: -3,
      z: -22,
      width: 2.68,
      height: 3.2,
      depth: 0.95,
      bottomY: 0,
      speed: 0,
      smashed: false,
    }),
    'melt_ice'
  );
  assert.equal(
    resolveObstacleCollision(pappu, {
      id: 91,
      kind: 'magma_wall',
      lane: 1,
      x: 3,
      z: -12,
      width: 2.68,
      height: 3.2,
      depth: 0.95,
      bottomY: 0,
      speed: 0,
      smashed: false,
    }),
    'cool_magma'
  );
  assert.equal(
    resolveObstacleCollision(pappu, {
      id: 92,
      kind: 'train_static',
      lane: 0,
      x: 0,
      z: -10,
      width: 2.38,
      height: 3.35,
      depth: 11.8,
      bottomY: 0,
      speed: 0,
      smashed: false,
    }),
    'smash'
  );
  assert.equal(
    getTargetSpeed(0, 'pappu_og', true),
    getTargetSpeed(0, 'pappu_og', false) * DASH_SPEED_MULT
  );

  const chuha = createInitialPlayerState('musa');
  for (let i = 0; i < 3; i++) collectCoin(chuha, 'purple');
  tryActivateAbility(chuha);
  assert.equal(chuha.abilityDuration, 7);
  assert.equal(chuha.abilityTimer, 7);
  collectCoin(chuha, 'gold');
  assert.equal(chuha.goldCoins, 2);
  assert.equal(
    getTargetSpeed(0, 'musa', true),
    getTargetSpeed(0, 'musa', false) * DASH_SPEED_MULT
  );
  assert.equal(
    resolveObstacleCollision(chuha, {
      id: 99,
      kind: 'train_static',
      lane: 0,
      x: 0,
      z: 0,
      width: 2.38,
      height: 3.35,
      depth: 11.8,
      bottomY: 0,
      speed: 0,
      smashed: false,
    }),
    'smash'
  );
  const umarChar = CHARACTERS.find((c) => c.id === 'omar');
  assert.equal(umarChar?.name, 'Umar');
});

test('Zaki arrives at 2000, spawns 3 magma walls with water counter, and retreats; Umar retreats after 3 ice walls', () => {
  const state = createInitialPlayerState('ammar');
  state.score = ZAKI_TRIGGER_SCORE - 1;
  assert.equal(updateZakiEncounter(state), false);
  state.score = ZAKI_TRIGGER_SCORE;
  assert.equal(updateZakiEncounter(state), true);
  assert.equal(state.zakiActive, true);

  let seed = 42;
  const rng = () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };
  const pre = buildChunkPattern(3, 10, rng, false, false, false);
  assert.equal(pre.coins.some((c) => c.kind === 'water'), false);

  const zakiPat = buildChunkPattern(3, 10, rng, false, false, shouldSpawnZakiMagmaWall(state));
  assert.equal(zakiPat.villainWall, 'magma');
  assert.equal(zakiPat.coins.some((c) => c.kind === 'water'), true);
  assert.equal(zakiPat.obstacles.filter((o) => o.kind === 'magma_wall').length, 2);

  // Cool a magma wall with water charge
  collectCoin(state, 'water');
  const magmaWall = {
    id: 90,
    kind: 'magma_wall' as const,
    lane: 0 as const,
    x: 0,
    z: 0,
    width: 2.68,
    height: 3.0,
    depth: 0.95,
    bottomY: 0,
    speed: 0,
    smashed: false,
  };
  const preScore = state.score;
  assert.equal(resolveObstacleCollision(state, magmaWall), 'cool_magma');
  assert.equal(state.score, preScore + MAGMA_BREAK_SCORE);

  // Zaki retreats after 3 magma walls and does not re-trigger
  for (let i = 0; i < ZAKI_MAX_MAGMA_WALLS; i++) {
    recordZakiMagmaWallSpawned(state);
  }
  assert.equal(shouldSpawnZakiMagmaWall(state), false);
  assert.equal(finishZakiRetreat(state), true);
  assert.equal(state.zakiActive, false);
  assert.equal(state.zakiRetreated, true);
  assert.equal(updateZakiEncounter(state), false);

  // Now Umar arrives at 5000, spawns max 3 ice walls, and retreats cleanly
  state.score = UMAR_TRIGGER_SCORE;
  assert.equal(updateUmarEncounter(state), true);
  for (let i = 0; i < UMAR_MAX_ICE_WALLS; i++) {
    assert.equal(shouldSpawnUmarIceWall(state), true);
    recordUmarIceWallSpawned(state);
  }
  assert.equal(shouldSpawnUmarIceWall(state), false);
  assert.equal(finishUmarRetreat(state), true);
  assert.equal(state.umarActive, false);
  assert.equal(state.umarRetreated, true);
  assert.equal(state.fireCharges, 0);
  assert.equal(updateUmarEncounter(state), false);
});

test('highway map uses compact car dimensions instead of subway trains', () => {
  const trainDim = getObstacleDimensions('train_moving', false);
  const carDim = getObstacleDimensions('train_moving', true);
  assert.ok(carDim.depth < trainDim.depth);
  assert.ok(carDim.height < trainDim.height);
  assert.ok(carDim.movingSpeed > trainDim.movingSpeed);
});

test('runner speed increases smoothly as score grows', () => {
  const low = getTargetSpeed(2, 'ammar', false, 0);
  const mid = getTargetSpeed(2, 'ammar', false, 5000);
  const high = getTargetSpeed(2, 'ammar', false, 20000);
  assert.ok(mid > low);
  assert.ok(high > mid);
});

test('stepping on top of a car or train roof is safe and supports running, while hitting the front crashes', () => {
  const car = {
    id: 201,
    kind: 'train_static' as const,
    lane: 0 as const,
    x: 0,
    z: 0,
    width: 2.18,
    height: 1.85,
    depth: 5.2,
    bottomY: 0,
    speed: 0,
    smashed: false,
  };
  const train = {
    id: 202,
    kind: 'train_moving' as const,
    lane: 1 as const,
    x: 3,
    z: 0,
    width: 2.38,
    height: 3.35,
    depth: 11.8,
    bottomY: 0,
    speed: 10.5,
    smashed: false,
  };

  // Stepping onto the car roof does not crash and gives roof supportY
  const onCar = createInitialPlayerState('farhan');
  onCar.y = 1.6;
  onCar.vy = -5;
  onCar.grounded = false;
  assert.equal(resolveObstacleCollision(onCar, car), 'phase');
  const carSupport = getSupportSurfaceY(onCar, [car]);
  assert.equal(carSupport, 1.85);
  const landedCar = stepVerticalPhysics(onCar, 0.1, carSupport);
  assert.equal(landedCar.landed, true);
  assert.equal(onCar.y, 1.85);
  assert.equal(onCar.grounded, true);

  // Stepping off the car drops smoothly back toward ground (y = 0)
  const dropped = stepVerticalPhysics(onCar, 0.1, 0);
  assert.equal(dropped.landed, false);
  assert.equal(onCar.grounded, false);
  assert.ok(onCar.y < 1.85);

  // Stepping onto a moving train roof does not crash
  const onTrain = createInitialPlayerState('farhan');
  onTrain.lane = 1;
  onTrain.x = 3;
  onTrain.y = 2.9;
  onTrain.grounded = false;
  assert.equal(resolveObstacleCollision(onTrain, train), 'phase');
  assert.equal(getSupportSurfaceY(onTrain, [train]), 3.35);

  // Running straight into the front/side of a car still crashes
  const hitFront = createInitialPlayerState('farhan');
  hitFront.y = 0;
  assert.equal(resolveObstacleCollision(hitFront, car), 'crash');
});

test('swept coin pickup never tunnels past coins at high speed and ignores far lanes', () => {
  const player = createInitialPlayerState('ammar');
  // Coin jumps from z = -2.8 straight to z = +3.2 in a single fast frame (tunneling case)
  assert.equal(
    didCollectCoinSwept(player, 0, 1.0, -2.8, { x: 0, y: 1.0, z: 3.2, kind: 'gold' }),
    true
  );
  // Special orb with generous pickup radius
  assert.equal(
    didCollectCoinSwept(player, 1.5, 1.2, -2.0, { x: 1.5, y: 1.2, z: 2.0, kind: 'purple' }),
    true
  );
  // Coin in a completely different lane is not collected
  assert.equal(
    didCollectCoinSwept(player, 3.0, 1.0, -1.0, { x: 3.0, y: 1.0, z: 1.0, kind: 'gold' }),
    false
  );
  // High overhead coin well above jumping/standing height is not collected
  assert.equal(
    didCollectCoinSwept(player, 0, 5.0, -1.0, { x: 0, y: 5.0, z: 1.0, kind: 'gold' }),
    false
  );
});

test('running up a static train ramp raises player smoothly to the roof without crashing', () => {
  const trainDims = getObstacleDimensions('train_static', false);
  const rampLength = getObstacleRampLength('train_static', false);
  assert.equal(rampLength, TRAIN_RAMP_LENGTH);
  assert.equal(getObstacleRampLength('train_moving', false), 0);

  const staticTrain = {
    id: 99,
    kind: 'train_static' as const,
    lane: 0 as const,
    x: 0,
    z: -10,
    width: trainDims.width,
    height: trainDims.height,
    depth: trainDims.depth,
    bottomY: trainDims.bottomY,
    speed: 0,
    smashed: false,
    rampLength,
  };
  const frontZ = staticTrain.z + staticTrain.depth * 0.5;
  const player = createInitialPlayerState('ammar');

  // At bottom of ramp (not colliding with train body, starts lifting immediately)
  player.z = frontZ + rampLength - 0.1;
  player.y = 0;
  assert.notEqual(resolveObstacleCollision(player, staticTrain), 'crash');
  const lowY = getSupportSurfaceY(player, [staticTrain]);
  assert.ok(lowY > 0 && lowY < 0.3, `expected slight ramp lift near start, got ${lowY}`);

  // Halfway up ramp
  player.z = frontZ + rampLength * 0.5;
  player.y = trainDims.height * 0.45;
  assert.notEqual(resolveObstacleCollision(player, staticTrain), 'crash');
  const midY = getSupportSurfaceY(player, [staticTrain]);
  assert.ok(Math.abs(midY - trainDims.height * 0.5) < 0.15, `expected mid ramp height, got ${midY}`);

  // Transition seamlessly onto train roof
  player.z = frontZ - 0.5;
  player.y = trainDims.height;
  assert.notEqual(resolveObstacleCollision(player, staticTrain), 'crash');
  assert.equal(getSupportSurfaceY(player, [staticTrain]), trainDims.height);
});


