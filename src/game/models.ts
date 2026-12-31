import * as THREE from 'three';
import { CharacterSpec, MapId } from './characters';
import { SkinId, getSkin } from './skins';
import { ProceduralTexturePack } from './textures';

export interface CharacterRig {
  root: THREE.Group;
  bodyPivot: THREE.Group;
  headPivot: THREE.Group;
  leftArm: THREE.Group;
  rightArm: THREE.Group;
  leftLeg: THREE.Group;
  rightLeg: THREE.Group;
  abilityGroup: THREE.Group;
  wingsGroup?: THREE.Group;
  magnetRings?: THREE.Group;
  dashCone?: THREE.Mesh;
  ghostHalo?: THREE.Mesh;
  clockRings?: THREE.Group;
  shieldDome?: THREE.Mesh;
  tornadoGroup?: THREE.Group;
  rocketFlames?: THREE.Group;
  coinStormRings?: THREE.Group;
  thunderAura?: THREE.Group;
  novaGroup?: THREE.Group;
  waterWaveGroup?: THREE.Group;
  money4xGroup?: THREE.Group;
  fireStormGroup?: THREE.Group;
  highJumpGroup?: THREE.Group;
  fartClouds?: THREE.Group;
  ratTail?: THREE.Group;
  pappuOgGroup?: THREE.Group;
  materialsToFade: THREE.MeshStandardMaterial[];
  shadowDisc: THREE.Mesh;
  skinMaterials: {
    jacket: THREE.MeshStandardMaterial;
    accent: THREE.MeshStandardMaterial;
    secondary: THREE.MeshStandardMaterial;
    pants: THREE.MeshStandardMaterial;
    shoe: THREE.MeshStandardMaterial;
    baseSpec: CharacterSpec;
  };
}

export interface ChaserRig {
  root: THREE.Group;
  bodyPivot: THREE.Group;
  leftArm: THREE.Group;
  rightArm: THREE.Group;
  leftLeg: THREE.Group;
  rightLeg: THREE.Group;
  shadowDisc: THREE.Mesh;
}

export function createCharacterRig(
  spec: CharacterSpec,
  textures: ProceduralTexturePack
): CharacterRig {
  const root = new THREE.Group();
  const bodyPivot = new THREE.Group();
  root.add(bodyPivot);

  const materialsToFade: THREE.MeshStandardMaterial[] = [];
  const makeMat = (
    color: number,
    roughness = 0.72,
    metalness = 0.08,
    emissive = 0x000000,
    emissiveIntensity = 0
  ) => {
    const m = new THREE.MeshStandardMaterial({
      color,
      roughness,
      metalness,
      emissive,
      emissiveIntensity,
      transparent: true,
      opacity: 1,
    });
    materialsToFade.push(m);
    return m;
  };

  const isIronMan = spec.abilityId === 'pappu_og';
  const isRat = spec.abilityId === 'fart_man';
  const skinMat = makeMat(spec.skinNum, 0.78, 0.02);
  const hairMat = makeMat(spec.hairNum, 0.85, 0.04);
  const jacketMat = makeMat(
    spec.jacketNum,
    isIronMan ? 0.24 : 0.56,
    isIronMan ? 0.78 : 0.14
  );
  const accentMat = makeMat(
    spec.accentNum,
    isIronMan ? 0.22 : 0.34,
    isIronMan ? 0.88 : 0.25,
    spec.accentNum,
    isIronMan ? 0.2 : 0.12
  );
  const secondaryMat = makeMat(
    spec.secondaryNum,
    0.2,
    0.6,
    spec.secondaryNum,
    isIronMan ? 1.25 : 0.18
  );
  const pantsMat = makeMat(spec.pantsNum, isIronMan ? 0.26 : 0.82, isIronMan ? 0.76 : 0.04);
  const shoeMat = makeMat(spec.shoeNum, isIronMan ? 0.22 : 0.42, isIronMan ? 0.86 : 0.12);
  const soleMat = makeMat(isIronMan ? 0x38bdf8 : 0xf1f5f9, isIronMan ? 0.15 : 0.68, 0.05, isIronMan ? 0x38bdf8 : 0x000000, isIronMan ? 0.8 : 0);
  const darkMetalMat = makeMat(0x1f2937, 0.3, 0.82);

  const makeLeg = (side: -1 | 1) => {
    const leg = new THREE.Group();
    leg.position.set(side * 0.17, 0.84, 0);

    const thigh = new THREE.Mesh(new THREE.CylinderGeometry(0.115, 0.095, 0.7, 10), pantsMat);
    thigh.position.y = -0.35;
    thigh.castShadow = true;
    leg.add(thigh);

    const shoeUpper = new THREE.Mesh(new THREE.BoxGeometry(0.21, 0.13, 0.38), shoeMat);
    shoeUpper.position.set(0, -0.74, -0.05);
    shoeUpper.castShadow = true;
    leg.add(shoeUpper);

    const shoeSole = new THREE.Mesh(new THREE.BoxGeometry(0.23, 0.05, 0.41), soleMat);
    shoeSole.position.set(0, -0.815, -0.05);
    leg.add(shoeSole);

    return leg;
  };
  const leftLeg = makeLeg(-1);
  const rightLeg = makeLeg(1);
  bodyPivot.add(leftLeg, rightLeg);

  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.62, 0.32), jacketMat);
  torso.position.y = 1.13;
  torso.castShadow = true;
  bodyPivot.add(torso);

  const chestStripe = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.14, 0.34), accentMat);
  chestStripe.position.y = 1.24;
  bodyPivot.add(chestStripe);

  const collar = new THREE.Mesh(new THREE.TorusGeometry(0.19, 0.055, 8, 16), isIronMan ? accentMat : secondaryMat);
  collar.rotation.x = Math.PI / 2;
  collar.position.y = 1.45;
  bodyPivot.add(collar);

  if (isIronMan) {
    // Glowing cyan Arc Reactor on the front chest plate
    const reactorRim = new THREE.Mesh(new THREE.TorusGeometry(0.115, 0.028, 8, 20), accentMat);
    reactorRim.position.set(0, 1.24, -0.175);
    bodyPivot.add(reactorRim);
    const reactorCore = new THREE.Mesh(new THREE.CylinderGeometry(0.092, 0.092, 0.05, 18), secondaryMat);
    reactorCore.rotation.x = Math.PI / 2;
    reactorCore.position.set(0, 1.24, -0.178);
    bodyPivot.add(reactorCore);
    // Gold abdominal armor plate & shoulder pauldrons
    const abPlate = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.22, 0.35), accentMat);
    abPlate.position.set(0, 0.96, 0);
    bodyPivot.add(abPlate);
    for (const s of [-1, 1]) {
      const pauldron = new THREE.Mesh(new THREE.SphereGeometry(0.165, 10, 10), jacketMat);
      pauldron.scale.set(1.05, 0.72, 1.0);
      pauldron.position.set(s * 0.36, 1.42, 0);
      pauldron.castShadow = true;
      bodyPivot.add(pauldron);
      const trim = new THREE.Mesh(new THREE.TorusGeometry(0.145, 0.022, 6, 14), accentMat);
      trim.rotation.z = s * 0.45;
      trim.position.set(s * 0.37, 1.4, 0);
      bodyPivot.add(trim);
    }
    // Gold knee plates on both legs
    for (const leg of [leftLeg, rightLeg]) {
      const knee = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.16, 0.24), accentMat);
      knee.position.set(0, -0.34, -0.02);
      leg.add(knee);
    }
  }

  let ratTail: THREE.Group | undefined;
  const ratPinkMat = makeMat(0xf472b6, 0.56, 0.06);
  const ratNoseMat = makeMat(0xec4899, 0.26, 0.15);
  const ratBellyMat = makeMat(0xe2e8f0, 0.85, 0.02);
  const ratFurMat = makeMat(0x64748b, 0.88, 0.02);
  const ratWhiskerMat = makeMat(0x0f172a, 0.45, 0.1);
  const ratTeethMat = makeMat(0xffffff, 0.2, 0.05);

  if (isRat) {
    // Round fuzzy rat belly patch on the front of the torso
    const belly = new THREE.Mesh(new THREE.SphereGeometry(0.24, 14, 12), ratBellyMat);
    belly.scale.set(0.92, 1.08, 0.5);
    belly.position.set(0, 1.07, -0.115);
    belly.castShadow = true;
    bodyPivot.add(belly);

    // Long curved pink segmented rat tail wagging out behind Chuha!
    ratTail = new THREE.Group();
    ratTail.position.set(0, 0.86, 0.16);
    const tailCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(0, 0.06, 0.34),
      new THREE.Vector3(0.08, 0.22, 0.68),
      new THREE.Vector3(-0.04, 0.48, 0.96),
      new THREE.Vector3(0.02, 0.66, 1.18),
    ]);
    const tailMesh = new THREE.Mesh(
      new THREE.TubeGeometry(tailCurve, 22, 0.046, 8, false),
      ratPinkMat
    );
    tailMesh.castShadow = true;
    ratTail.add(tailMesh);
    const tailTip = new THREE.Mesh(new THREE.SphereGeometry(0.032, 8, 8), ratNoseMat);
    tailTip.position.set(0.02, 0.66, 1.18);
    ratTail.add(tailTip);
    bodyPivot.add(ratTail);
  }

  const backpack = new THREE.Group();
  backpack.position.set(0, 1.16, 0.22);
  const packBody = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.42, 0.16), darkMetalMat);
  packBody.castShadow = true;
  backpack.add(packBody);

  if (spec.abilityId === 'fly') {
    for (const s of [-1, 1]) {
      const nozzle = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.085, 0.34, 10), secondaryMat);
      nozzle.position.set(s * 0.14, -0.04, 0.07);
      backpack.add(nozzle);
      const wingStub = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.06, 0.12), accentMat);
      wingStub.position.set(s * 0.26, 0.1, 0.02);
      wingStub.rotation.z = s * 0.35;
      backpack.add(wingStub);
    }
  } else if (spec.abilityId === 'magnet_jump') {
    const magArc = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.045, 8, 14, Math.PI), secondaryMat);
    magArc.position.set(0, 0.02, 0.1);
    backpack.add(magArc);
    for (const s of [-1, 1]) {
      const tip = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.09, 0.09), accentMat);
      tip.position.set(s * 0.13, -0.03, 0.1);
      backpack.add(tip);
    }
  } else if (spec.abilityId === 'dash') {
    for (const s of [-1, 1]) {
      const thr = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.105, 0.46, 10), accentMat);
      thr.rotation.x = Math.PI * 0.14;
      thr.position.set(s * 0.16, 0.02, 0.08);
      backpack.add(thr);
    }
  } else if (spec.abilityId === 'invisible') {
    const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.14, 0), secondaryMat);
    core.position.set(0, 0.02, 0.11);
    backpack.add(core);
  } else if (spec.abilityId === 'slow_time') {
    // Cyan chronometer clock ring pack
    const dial = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.038, 8, 20), secondaryMat);
    dial.position.set(0, 0.02, 0.11);
    backpack.add(dial);
    const hand = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.14, 0.04), accentMat);
    hand.position.set(0, 0.06, 0.13);
    backpack.add(hand);
  } else if (spec.abilityId === 'tornado') {
    // Wind-turbine cyclone pack
    const turbine = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.12, 0.24, 10), accentMat);
    turbine.rotation.x = Math.PI / 2;
    turbine.position.set(0, 0.04, 0.12);
    backpack.add(turbine);
    for (let i = 0; i < 3; i++) {
      const fin = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.26, 0.04), secondaryMat);
      fin.rotation.z = (i * Math.PI * 2) / 3;
      fin.position.set(0, 0.04, 0.24);
      backpack.add(fin);
    }
  } else if (spec.abilityId === 'rocket_boots') {
    // Twin orange rocket fuel tanks
    for (const s of [-1, 1]) {
      const tank = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.44, 10), accentMat);
      tank.position.set(s * 0.13, 0.02, 0.1);
      backpack.add(tank);
      const cap = new THREE.Mesh(new THREE.ConeGeometry(0.085, 0.14, 10), secondaryMat);
      cap.position.set(s * 0.13, 0.3, 0.1);
      backpack.add(cap);
    }
  } else if (spec.abilityId === 'coin_storm') {
    // Golden coin vault pack
    const vault = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.34, 0.18), accentMat);
    vault.position.set(0, 0.02, 0.1);
    backpack.add(vault);
    const emblem = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.06, 12), secondaryMat);
    emblem.rotation.x = Math.PI / 2;
    emblem.position.set(0, 0.02, 0.2);
    backpack.add(emblem);
  } else if (spec.abilityId === 'thunder') {
    // Lightning Tesla coil pack
    const coil = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.09, 0.48, 8), accentMat);
    coil.position.set(0, 0.06, 0.12);
    backpack.add(coil);
    for (const ry of [-0.08, 0.06, 0.2]) {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.025, 6, 14), secondaryMat);
      ring.rotation.x = Math.PI / 2;
      ring.position.set(0, ry, 0.12);
      backpack.add(ring);
    }
  } else if (spec.abilityId === 'galaxy_nova') {
    for (const s of [-1, 1]) {
      const nozzle = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.095, 0.44, 10), secondaryMat);
      nozzle.position.set(s * 0.16, -0.02, 0.08);
      backpack.add(nozzle);
      const wing = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.07, 0.14), accentMat);
      wing.position.set(s * 0.34, 0.14, 0.04);
      wing.rotation.z = s * 0.42;
      backpack.add(wing);
    }
    const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.15, 0), secondaryMat);
    core.position.set(0, 0.06, 0.14);
    backpack.add(core);
  } else if (spec.abilityId === 'tidal_wave') {
    // Twin aqua hydro-jet tanks + seafoam crest
    for (const s of [-1, 1]) {
      const tank = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.44, 10), accentMat);
      tank.position.set(s * 0.14, 0.02, 0.1);
      backpack.add(tank);
      const cap = new THREE.Mesh(new THREE.SphereGeometry(0.085, 8, 8), secondaryMat);
      cap.position.set(s * 0.14, 0.24, 0.1);
      backpack.add(cap);
    }
    const droplet = new THREE.Mesh(new THREE.OctahedronGeometry(0.13, 0), secondaryMat);
    droplet.position.set(0, 0.08, 0.18);
    backpack.add(droplet);
  } else if (spec.abilityId === 'money_4x') {
    // Golden money vault pack + emerald core
    const vault = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.36, 0.2), accentMat);
    vault.position.set(0, 0.02, 0.11);
    backpack.add(vault);
    const gem = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.07, 12), secondaryMat);
    gem.rotation.x = Math.PI / 2;
    gem.position.set(0, 0.02, 0.22);
    backpack.add(gem);
  } else if (spec.abilityId === 'fire_storm') {
    // Twin blazing jet-burners + ember core
    for (const s of [-1, 1]) {
      const tank = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.095, 0.44, 10), accentMat);
      tank.position.set(s * 0.14, 0.02, 0.1);
      backpack.add(tank);
      const flameCap = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.22, 8), secondaryMat);
      flameCap.position.set(s * 0.14, 0.34, 0.1);
      backpack.add(flameCap);
    }
    const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.14, 0), secondaryMat);
    core.position.set(0, 0.06, 0.16);
    backpack.add(core);
  } else if (spec.abilityId === 'high_jump') {
    // Twin spring-coil jump booster pack
    for (const s of [-1, 1]) {
      const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 0.42, 10), accentMat);
      tube.position.set(s * 0.14, 0.02, 0.1);
      backpack.add(tube);
      const coil = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.026, 6, 14), secondaryMat);
      coil.rotation.x = Math.PI / 2;
      coil.position.set(s * 0.14, -0.14, 0.1);
      backpack.add(coil);
    }
  } else if (spec.abilityId === 'pappu_og') {
    // Iron Man twin flight thrusters + glowing cyan spine reactor strip + gold stabilizers
    const backPlate = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.46, 0.16), jacketMat);
    backPlate.position.set(0, 0.02, 0.04);
    backpack.add(backPlate);
    const spineStrip = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.38, 0.06), secondaryMat);
    spineStrip.position.set(0, 0.02, 0.14);
    backpack.add(spineStrip);
    for (const s of [-1, 1]) {
      const thruster = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.105, 0.42, 12), accentMat);
      thruster.position.set(s * 0.18, -0.06, 0.09);
      thruster.rotation.x = 0.14;
      backpack.add(thruster);
      const glow = new THREE.Mesh(new THREE.SphereGeometry(0.072, 8, 8), secondaryMat);
      glow.position.set(s * 0.18, -0.27, 0.12);
      backpack.add(glow);
      const flap = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.07, 0.12), accentMat);
      flap.position.set(s * 0.32, 0.16, 0.06);
      flap.rotation.z = s * 0.36;
      backpack.add(flap);
    }
  } else {
    // Shield crest pack
    const crest = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.1, 0.08, 6), accentMat);
    crest.rotation.x = Math.PI / 2;
    crest.position.set(0, 0.02, 0.11);
    backpack.add(crest);
  }
  if (!isRat) {
    bodyPivot.add(backpack);
  }

  const makeArm = (side: -1 | 1) => {
    const arm = new THREE.Group();
    arm.position.set(side * 0.37, 1.38, 0);

    const sleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.072, 0.48, 8), jacketMat);
    sleeve.position.y = -0.22;
    sleeve.castShadow = true;
    arm.add(sleeve);

    const band = new THREE.Mesh(new THREE.CylinderGeometry(0.086, 0.082, isIronMan ? 0.2 : 0.08, 8), isIronMan ? accentMat : secondaryMat);
    band.position.y = isIronMan ? -0.34 : -0.4;
    arm.add(band);

    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.076, 8, 8), isIronMan ? accentMat : skinMat);
    hand.position.y = -0.49;
    arm.add(hand);

    if (isIronMan) {
      const palm = new THREE.Mesh(new THREE.SphereGeometry(0.048, 8, 8), secondaryMat);
      palm.position.set(0, -0.535, 0);
      arm.add(palm);
    }

    return arm;
  };
  const leftArm = makeArm(-1);
  const rightArm = makeArm(1);
  bodyPivot.add(leftArm, rightArm);

  const headPivot = new THREE.Group();
  headPivot.position.set(0, 1.52, 0);
  bodyPivot.add(headPivot);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.23, 14, 12), skinMat);
  head.position.y = 0.2;
  head.castShadow = true;
  headPivot.add(head);

  const eyeMat = makeMat(0x111827, 0.2, 0.1);
  for (const s of [-1, 1]) {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.032, 6, 6), eyeMat);
    eye.position.set(s * 0.085, 0.21, -0.205);
    headPivot.add(eye);
  }

  if (spec.abilityId === 'fly') {
    const hair = new THREE.Mesh(new THREE.SphereGeometry(0.24, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.58), hairMat);
    hair.position.set(0, 0.22, 0.02);
    headPivot.add(hair);
    const gogglesBand = new THREE.Mesh(new THREE.TorusGeometry(0.235, 0.026, 6, 16), darkMetalMat);
    gogglesBand.rotation.x = Math.PI / 2 - 0.18;
    gogglesBand.position.y = 0.29;
    headPivot.add(gogglesBand);
    for (const s of [-1, 1]) {
      const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.05, 10), secondaryMat);
      lens.rotation.x = Math.PI / 2;
      lens.position.set(s * 0.09, 0.31, -0.22);
      headPivot.add(lens);
    }
  } else if (spec.abilityId === 'magnet_jump') {
    const cap = new THREE.Mesh(new THREE.SphereGeometry(0.245, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.52), accentMat);
    cap.position.y = 0.23;
    headPivot.add(cap);
    const brim = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.04, 0.22), secondaryMat);
    brim.position.set(0, 0.24, 0.24);
    headPivot.add(brim);
  } else if (spec.abilityId === 'dash') {
    const hairBase = new THREE.Mesh(new THREE.SphereGeometry(0.242, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.56), hairMat);
    hairBase.position.y = 0.22;
    headPivot.add(hairBase);
    const band = new THREE.Mesh(new THREE.TorusGeometry(0.238, 0.032, 6, 16), accentMat);
    band.rotation.x = Math.PI / 2;
    band.position.y = 0.26;
    headPivot.add(band);
    for (const sx of [-0.1, 0, 0.1]) {
      const spike = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.19, 6), hairMat);
      spike.position.set(sx, 0.44, -0.02);
      spike.rotation.x = -0.35;
      headPivot.add(spike);
    }
  } else if (spec.abilityId === 'invisible') {
    const hood = new THREE.Mesh(new THREE.SphereGeometry(0.275, 12, 10), jacketMat);
    hood.position.set(0, 0.22, 0.04);
    headPivot.add(hood);
    const visor = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.095, 0.14), secondaryMat);
    visor.position.set(0, 0.22, -0.2);
    headPivot.add(visor);
  } else if (spec.abilityId === 'slow_time') {
    // Sleek cyber-time headset + shades
    const hair = new THREE.Mesh(new THREE.SphereGeometry(0.242, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.56), hairMat);
    hair.position.set(0, 0.22, 0.02);
    headPivot.add(hair);
    const shades = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.085, 0.12), secondaryMat);
    shades.position.set(0, 0.21, -0.2);
    headPivot.add(shades);
    const band = new THREE.Mesh(new THREE.TorusGeometry(0.255, 0.028, 6, 16, Math.PI), accentMat);
    band.position.set(0, 0.22, 0.0);
    headPivot.add(band);
  } else if (spec.abilityId === 'tornado') {
    // Storm headband + swept wind hair + visor
    const hair = new THREE.Mesh(new THREE.SphereGeometry(0.244, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.56), hairMat);
    hair.position.set(0, 0.22, 0.02);
    headPivot.add(hair);
    const band = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.036, 8, 18), accentMat);
    band.rotation.x = Math.PI / 2;
    band.position.y = 0.27;
    headPivot.add(band);
    const visor = new THREE.Mesh(new THREE.BoxGeometry(0.33, 0.075, 0.1), secondaryMat);
    visor.position.set(0, 0.22, -0.21);
    headPivot.add(visor);
  } else if (spec.abilityId === 'rocket_boots') {
    // Rocket helmet + yellow visor
    const helmet = new THREE.Mesh(new THREE.SphereGeometry(0.268, 14, 12), jacketMat);
    helmet.position.set(0, 0.22, 0.01);
    headPivot.add(helmet);
    const visor = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.13, 0.14), secondaryMat);
    visor.position.set(0, 0.22, -0.2);
    headPivot.add(visor);
    const fin = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.12, 0.36), secondaryMat);
    fin.position.set(0, 0.45, 0.02);
    headPivot.add(fin);
  } else if (spec.abilityId === 'coin_storm') {
    // Emerald wrap band + gold front crest
    const hair = new THREE.Mesh(new THREE.SphereGeometry(0.242, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.52), hairMat);
    hair.position.set(0, 0.22, 0.02);
    headPivot.add(hair);
    const wrap = new THREE.Mesh(new THREE.TorusGeometry(0.244, 0.05, 8, 18), accentMat);
    wrap.rotation.x = Math.PI / 2;
    wrap.position.y = 0.3;
    headPivot.add(wrap);
    const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.07, 0), secondaryMat);
    gem.position.set(0, 0.31, -0.24);
    headPivot.add(gem);
  } else if (spec.abilityId === 'thunder') {
    // Sharp lightning crest headband
    const hair = new THREE.Mesh(new THREE.SphereGeometry(0.242, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.55), hairMat);
    hair.position.set(0, 0.22, 0.02);
    headPivot.add(hair);
    const band = new THREE.Mesh(new THREE.TorusGeometry(0.242, 0.032, 8, 18), accentMat);
    band.rotation.x = Math.PI / 2;
    band.position.y = 0.28;
    headPivot.add(band);
    for (const s of [-1, 1]) {
      const bolt = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.22, 5), accentMat);
      bolt.position.set(s * 0.24, 0.36, 0);
      bolt.rotation.z = s * -0.5;
      headPivot.add(bolt);
    }
  } else if (spec.abilityId === 'galaxy_nova') {
    const hair = new THREE.Mesh(new THREE.SphereGeometry(0.242, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.56), hairMat);
    hair.position.set(0, 0.22, 0.02);
    headPivot.add(hair);
    const crown = new THREE.Mesh(new THREE.TorusGeometry(0.255, 0.038, 8, 20), secondaryMat);
    crown.rotation.x = Math.PI / 2;
    crown.position.y = 0.31;
    headPivot.add(crown);
    const star = new THREE.Mesh(new THREE.OctahedronGeometry(0.08, 0), secondaryMat);
    star.position.set(0, 0.36, -0.23);
    headPivot.add(star);
  } else if (spec.abilityId === 'tidal_wave') {
    // Ocean blue hydro headband + wave fins
    const hair = new THREE.Mesh(new THREE.SphereGeometry(0.244, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.56), hairMat);
    hair.position.set(0, 0.22, 0.02);
    headPivot.add(hair);
    const band = new THREE.Mesh(new THREE.TorusGeometry(0.245, 0.038, 8, 20), accentMat);
    band.rotation.x = Math.PI / 2;
    band.position.y = 0.28;
    headPivot.add(band);
    for (const s of [-1, 1]) {
      const fin = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.24, 6), secondaryMat);
      fin.position.set(s * 0.23, 0.36, 0.02);
      fin.rotation.z = s * -0.45;
      headPivot.add(fin);
    }
  } else if (spec.abilityId === 'money_4x') {
    // Royal gold crown band + emerald front gem
    const hair = new THREE.Mesh(new THREE.SphereGeometry(0.244, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.55), hairMat);
    hair.position.set(0, 0.22, 0.02);
    headPivot.add(hair);
    const crown = new THREE.Mesh(new THREE.TorusGeometry(0.25, 0.045, 8, 20), accentMat);
    crown.rotation.x = Math.PI / 2;
    crown.position.y = 0.3;
    headPivot.add(crown);
    const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.08, 0), secondaryMat);
    gem.position.set(0, 0.34, -0.23);
    headPivot.add(gem);
  } else if (spec.abilityId === 'fire_storm') {
    // Blazing ember headband + triple flame crest
    const hair = new THREE.Mesh(new THREE.SphereGeometry(0.244, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.55), hairMat);
    hair.position.set(0, 0.22, 0.02);
    headPivot.add(hair);
    const band = new THREE.Mesh(new THREE.TorusGeometry(0.245, 0.038, 8, 20), accentMat);
    band.rotation.x = Math.PI / 2;
    band.position.y = 0.29;
    headPivot.add(band);
    for (const [fx, fy, rz] of [
      [-0.14, 0.41, 0.35],
      [0, 0.45, 0],
      [0.14, 0.41, -0.35],
    ] as const) {
      const flame = new THREE.Mesh(new THREE.ConeGeometry(0.052, 0.22, 6), secondaryMat);
      flame.position.set(fx, fy, -0.08);
      flame.rotation.z = rz;
      headPivot.add(flame);
    }
  } else if (spec.abilityId === 'high_jump') {
    // Sporty lime headband + winged side crests
    const hair = new THREE.Mesh(new THREE.SphereGeometry(0.244, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.55), hairMat);
    hair.position.set(0, 0.22, 0.02);
    headPivot.add(hair);
    const band = new THREE.Mesh(new THREE.TorusGeometry(0.244, 0.036, 8, 20), accentMat);
    band.rotation.x = Math.PI / 2;
    band.position.y = 0.29;
    headPivot.add(band);
    for (const s of [-1, 1]) {
      const wing = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.07, 0.1), secondaryMat);
      wing.position.set(s * 0.27, 0.36, 0.02);
      wing.rotation.z = s * 0.45;
      headPivot.add(wing);
    }
  } else if (spec.abilityId === 'pappu_og') {
    // Full Iron Man Helmet: Crimson armored dome + Gold faceplate + Glowing cyan eye slits
    const helmet = new THREE.Mesh(new THREE.SphereGeometry(0.268, 16, 14), jacketMat);
    helmet.position.set(0, 0.21, 0.01);
    helmet.castShadow = true;
    headPivot.add(helmet);
    const faceplate = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.32, 0.12), accentMat);
    faceplate.position.set(0, 0.2, -0.22);
    headPivot.add(faceplate);
    const chin = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.11, 0.12), accentMat);
    chin.position.set(0, 0.06, -0.215);
    headPivot.add(chin);
    const brow = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.055, 0.13), jacketMat);
    brow.position.set(0, 0.335, -0.225);
    headPivot.add(brow);
    for (const s of [-1, 1]) {
      const eyeSlit = new THREE.Mesh(new THREE.BoxGeometry(0.105, 0.04, 0.03), secondaryMat);
      eyeSlit.position.set(s * 0.082, 0.245, -0.288);
      eyeSlit.rotation.z = s * -0.1;
      headPivot.add(eyeSlit);
      const earPod = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 0.07, 10), accentMat);
      earPod.rotation.z = Math.PI / 2;
      earPod.position.set(s * 0.255, 0.2, 0);
      headPivot.add(earPod);
    }
    const crest = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 0.38), accentMat);
    crest.position.set(0, 0.45, 0.01);
    headPivot.add(crest);
  } else if (spec.abilityId === 'fart_man') {
    // Full 3D Cartoon Rat Head: big round pink-inner ears, pointed snout, nose, whiskers, buck teeth!
    head.scale.set(1.06, 0.96, 1.08);
    head.material = ratFurMat;

    // Big round rat ears with bright pink inner ear pads
    for (const s of [-1, 1]) {
      const earGroup = new THREE.Group();
      earGroup.position.set(s * 0.22, 0.41, 0.04);
      earGroup.rotation.z = s * -0.28;
      earGroup.rotation.y = s * 0.18;

      const outerEar = new THREE.Mesh(new THREE.CylinderGeometry(0.165, 0.165, 0.048, 16), ratFurMat);
      outerEar.rotation.x = Math.PI / 2;
      outerEar.castShadow = true;
      earGroup.add(outerEar);

      const innerEar = new THREE.Mesh(new THREE.CylinderGeometry(0.118, 0.118, 0.056, 16), ratPinkMat);
      innerEar.rotation.x = Math.PI / 2;
      innerEar.position.z = -0.008;
      earGroup.add(innerEar);

      headPivot.add(earGroup);
    }

    // Pointed forward rat snout
    const snout = new THREE.Mesh(new THREE.ConeGeometry(0.145, 0.34, 14), ratFurMat);
    snout.rotation.x = -Math.PI / 2;
    snout.position.set(0, 0.155, -0.28);
    snout.castShadow = true;
    headPivot.add(snout);

    // Shiny pink button nose at the snout tip
    const nose = new THREE.Mesh(new THREE.SphereGeometry(0.052, 10, 10), ratNoseMat);
    nose.position.set(0, 0.16, -0.455);
    headPivot.add(nose);

    // 6 crisp whiskers (3 per side fanning out)
    for (const s of [-1, 1]) {
      for (let wi = -1; wi <= 1; wi++) {
        const whisker = new THREE.Mesh(
          new THREE.CylinderGeometry(0.006, 0.004, 0.26, 6),
          ratWhiskerMat
        );
        whisker.rotation.z = Math.PI / 2 + s * wi * 0.18;
        whisker.rotation.y = s * -0.18;
        whisker.position.set(s * 0.16, 0.145 + wi * 0.025, -0.34);
        headPivot.add(whisker);
      }
    }

    // Cute white buck teeth under the snout
    for (const s of [-1, 1]) {
      const tooth = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.068, 0.026), ratTeethMat);
      tooth.position.set(s * 0.026, 0.088, -0.295);
      headPivot.add(tooth);
    }

    // Glossy bigger rat eyes with white catchlights
    for (const s of [-1, 1]) {
      const bigEye = new THREE.Mesh(new THREE.SphereGeometry(0.044, 8, 8), eyeMat);
      bigEye.position.set(s * 0.105, 0.245, -0.205);
      headPivot.add(bigEye);
      const shine = new THREE.Mesh(new THREE.SphereGeometry(0.015, 6, 6), ratTeethMat);
      shine.position.set(s * 0.095, 0.26, -0.242);
      headPivot.add(shine);
    }
  } else {
    // Shield headband + short sporty hair
    const hair = new THREE.Mesh(new THREE.SphereGeometry(0.242, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.54), hairMat);
    hair.position.set(0, 0.22, 0.02);
    headPivot.add(hair);
    const crownBand = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.036, 8, 18), accentMat);
    crownBand.rotation.x = Math.PI / 2;
    crownBand.position.y = 0.29;
    headPivot.add(crownBand);
  }

  const abilityGroup = new THREE.Group();
  abilityGroup.visible = false;
  bodyPivot.add(abilityGroup);

  let wingsGroup: THREE.Group | undefined;
  let magnetRings: THREE.Group | undefined;
  let dashCone: THREE.Mesh | undefined;
  let ghostHalo: THREE.Mesh | undefined;
  let clockRings: THREE.Group | undefined;
  let shieldDome: THREE.Mesh | undefined;
  let tornadoGroup: THREE.Group | undefined;
  let rocketFlames: THREE.Group | undefined;
  let coinStormRings: THREE.Group | undefined;
  let thunderAura: THREE.Group | undefined;
  let novaGroup: THREE.Group | undefined;
  let waterWaveGroup: THREE.Group | undefined;
  let money4xGroup: THREE.Group | undefined;
  let fireStormGroup: THREE.Group | undefined;
  let highJumpGroup: THREE.Group | undefined;
  let fartClouds: THREE.Group | undefined;
  let pappuOgGroup: THREE.Group | undefined;

  if (spec.abilityId === 'fly') {
    wingsGroup = new THREE.Group();
    wingsGroup.position.set(0, 1.2, 0.26);
    const wingMat = new THREE.MeshStandardMaterial({
      color: spec.accentNum,
      emissive: spec.accentNum,
      emissiveIntensity: 0.9,
      roughness: 0.2,
      metalness: 0.3,
      transparent: true,
      opacity: 0.88,
      side: THREE.DoubleSide,
    });
    for (const s of [-1, 1]) {
      const wing = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.38, 0.06), wingMat);
      wing.position.set(s * 0.72, 0.1, 0);
      wing.rotation.z = s * 0.18;
      wing.rotation.y = s * -0.18;
      wingsGroup.add(wing);

      const feather = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.7, 6), wingMat);
      feather.rotation.x = Math.PI;
      feather.position.set(s * 0.16, -0.46, 0.08);
      wingsGroup.add(feather);
    }
    abilityGroup.add(wingsGroup);
  } else if (spec.abilityId === 'magnet_jump') {
    magnetRings = new THREE.Group();
    magnetRings.position.set(0, 1.05, 0);
    const ringMat = new THREE.MeshStandardMaterial({
      color: spec.secondaryNum,
      emissive: spec.accentNum,
      emissiveIntensity: 0.75,
      roughness: 0.25,
      transparent: true,
      opacity: 0.78,
    });
    for (let i = 0; i < 2; i++) {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(1.15 + i * 0.35, 0.055, 8, 28), ringMat);
      ring.rotation.x = Math.PI / 2 + (i === 0 ? 0.28 : -0.28);
      magnetRings.add(ring);
    }
    abilityGroup.add(magnetRings);
  } else if (spec.abilityId === 'dash') {
    const coneMat = new THREE.MeshStandardMaterial({
      color: spec.secondaryNum,
      emissive: spec.accentNum,
      emissiveIntensity: 1.0,
      roughness: 0.2,
      transparent: true,
      opacity: 0.6,
      side: THREE.DoubleSide,
    });
    dashCone = new THREE.Mesh(new THREE.ConeGeometry(1.05, 2.35, 16, 1, true), coneMat);
    dashCone.rotation.x = -Math.PI / 2;
    dashCone.position.set(0, 1.0, -0.35);
    abilityGroup.add(dashCone);
  } else if (spec.abilityId === 'invisible') {
    const haloMat = new THREE.MeshStandardMaterial({
      color: spec.secondaryNum,
      emissive: spec.accentNum,
      emissiveIntensity: 0.9,
      roughness: 0.15,
      transparent: true,
      opacity: 0.65,
    });
    ghostHalo = new THREE.Mesh(new THREE.TorusGeometry(0.92, 0.06, 8, 24), haloMat);
    ghostHalo.rotation.x = Math.PI / 2;
    ghostHalo.position.set(0, 0.95, 0);
    abilityGroup.add(ghostHalo);
  } else if (spec.abilityId === 'slow_time') {
    clockRings = new THREE.Group();
    clockRings.position.set(0, 1.05, 0);
    const cMat = new THREE.MeshStandardMaterial({
      color: spec.secondaryNum,
      emissive: spec.accentNum,
      emissiveIntensity: 0.9,
      roughness: 0.2,
      transparent: true,
      opacity: 0.8,
    });
    const outer = new THREE.Mesh(new THREE.TorusGeometry(1.35, 0.055, 8, 28), cMat);
    outer.rotation.x = Math.PI / 2;
    clockRings.add(outer);
    const inner = new THREE.Mesh(new THREE.TorusGeometry(0.92, 0.04, 8, 24), cMat);
    inner.rotation.y = Math.PI / 3;
    clockRings.add(inner);
    abilityGroup.add(clockRings);
  } else if (spec.abilityId === 'tornado') {
    tornadoGroup = new THREE.Group();
    const windOuter = new THREE.MeshStandardMaterial({
      color: spec.secondaryNum,
      emissive: spec.accentNum,
      emissiveIntensity: 0.72,
      roughness: 0.18,
      transparent: true,
      opacity: 0.52,
      side: THREE.DoubleSide,
    });
    const windBand = new THREE.MeshStandardMaterial({
      color: 0xf8fafc,
      emissive: spec.accentNum,
      emissiveIntensity: 0.85,
      roughness: 0.15,
      transparent: true,
      opacity: 0.72,
    });
    const funnel = new THREE.Mesh(new THREE.CylinderGeometry(1.85, 0.62, 2.75, 18, 1, true), windOuter);
    funnel.position.y = 1.38;
    tornadoGroup.add(funnel);
    for (let i = 0; i < 4; i++) {
      const r = 0.78 + i * 0.34;
      const ring = new THREE.Mesh(new THREE.TorusGeometry(r, 0.065, 8, 28), windBand);
      ring.rotation.x = Math.PI / 2 + (i % 2 === 0 ? 0.18 : -0.14);
      ring.position.y = 0.42 + i * 0.62;
      tornadoGroup.add(ring);
    }
    abilityGroup.add(tornadoGroup);
  } else if (spec.abilityId === 'rocket_boots') {
    rocketFlames = new THREE.Group();
    const flameMat = new THREE.MeshStandardMaterial({
      color: spec.secondaryNum,
      emissive: spec.accentNum,
      emissiveIntensity: 1.4,
      roughness: 0.15,
      transparent: true,
      opacity: 0.88,
    });
    for (const s of [-1, 1]) {
      const jet = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.92, 10), flameMat);
      jet.rotation.x = Math.PI;
      jet.position.set(s * 0.17, -0.32, 0.06);
      rocketFlames.add(jet);
    }
    const ring = new THREE.Mesh(new THREE.TorusGeometry(1.0, 0.05, 8, 24), flameMat);
    ring.rotation.x = Math.PI / 2;
    ring.position.y = 0.16;
    rocketFlames.add(ring);
    abilityGroup.add(rocketFlames);
  } else if (spec.abilityId === 'coin_storm') {
    coinStormRings = new THREE.Group();
    coinStormRings.position.set(0, 1.05, 0);
    const stormMat = new THREE.MeshStandardMaterial({
      color: spec.secondaryNum,
      emissive: spec.accentNum,
      emissiveIntensity: 0.88,
      roughness: 0.18,
      transparent: true,
      opacity: 0.82,
    });
    for (let i = 0; i < 2; i++) {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(1.25 + i * 0.42, 0.055, 8, 28), stormMat);
      ring.rotation.x = Math.PI / 2 + (i === 0 ? 0.32 : -0.32);
      coinStormRings.add(ring);
    }
    for (let k = 0; k < 4; k++) {
      const a = (k * Math.PI) / 2;
      const orb = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.06, 12), stormMat);
      orb.position.set(Math.cos(a) * 1.45, 0, Math.sin(a) * 1.45);
      orb.rotation.z = Math.PI / 2;
      coinStormRings.add(orb);
    }
    abilityGroup.add(coinStormRings);
  } else if (spec.abilityId === 'thunder') {
    thunderAura = new THREE.Group();
    thunderAura.position.set(0, 1.1, 0);
    const boltMat = new THREE.MeshStandardMaterial({
      color: 0xfef08a,
      emissive: spec.accentNum,
      emissiveIntensity: 1.45,
      roughness: 0.1,
      transparent: true,
      opacity: 0.9,
    });
    const arcMat = new THREE.MeshStandardMaterial({
      color: spec.secondaryNum,
      emissive: spec.secondaryNum,
      emissiveIntensity: 1.0,
      transparent: true,
      opacity: 0.72,
    });
    const ring = new THREE.Mesh(new THREE.TorusGeometry(1.18, 0.06, 8, 28), arcMat);
    ring.rotation.x = Math.PI / 2;
    thunderAura.add(ring);
    for (let i = 0; i < 4; i++) {
      const spike = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.95, 5), boltMat);
      const ang = (i * Math.PI) / 2 + 0.4;
      spike.position.set(Math.cos(ang) * 0.92, 0.1, Math.sin(ang) * 0.92);
      spike.rotation.z = Math.cos(ang) * 0.65;
      spike.rotation.x = Math.sin(ang) * -0.65;
      thunderAura.add(spike);
    }
    abilityGroup.add(thunderAura);
  } else if (spec.abilityId === 'galaxy_nova') {
    novaGroup = new THREE.Group();
    wingsGroup = new THREE.Group();
    wingsGroup.position.set(0, 1.25, 0.28);
    const wingMat = new THREE.MeshStandardMaterial({
      color: spec.accentNum,
      emissive: spec.accentNum,
      emissiveIntensity: 1.25,
      roughness: 0.15,
      metalness: 0.35,
      transparent: true,
      opacity: 0.9,
      side: THREE.DoubleSide,
    });
    const goldMat = new THREE.MeshStandardMaterial({
      color: spec.secondaryNum,
      emissive: spec.secondaryNum,
      emissiveIntensity: 1.35,
      roughness: 0.1,
      transparent: true,
      opacity: 0.85,
    });
    for (const s of [-1, 1]) {
      const wing = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.52, 0.08), wingMat);
      wing.position.set(s * 1.05, 0.18, 0);
      wing.rotation.z = s * 0.22;
      wing.rotation.y = s * -0.18;
      wingsGroup.add(wing);

      const trim = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.16, 0.1), goldMat);
      trim.position.set(s * 0.96, 0.36, 0.02);
      trim.rotation.z = s * 0.24;
      wingsGroup.add(trim);
    }
    novaGroup.add(wingsGroup);
    for (let i = 0; i < 3; i++) {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(1.35 + i * 0.42, 0.065, 8, 32), i % 2 === 0 ? goldMat : wingMat);
      ring.position.y = 1.05;
      ring.rotation.x = Math.PI / 2 + (i - 1) * 0.45;
      novaGroup.add(ring);
    }
    abilityGroup.add(novaGroup);
  } else if (spec.abilityId === 'tidal_wave') {
    waterWaveGroup = new THREE.Group();
    const waterMat = new THREE.MeshStandardMaterial({
      color: spec.accentNum,
      emissive: 0x0284c7,
      emissiveIntensity: 0.95,
      roughness: 0.12,
      metalness: 0.35,
      transparent: true,
      opacity: 0.62,
      side: THREE.DoubleSide,
    });
    const foamMat = new THREE.MeshStandardMaterial({
      color: 0xe0f2fe,
      emissive: 0x7dd3fc,
      emissiveIntensity: 1.1,
      roughness: 0.15,
      transparent: true,
      opacity: 0.88,
    });
    // Sweeping crescent tsunami wave wall surging ahead & swirling aqua vortex rings!
    const wave = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 2.2, 1.85, 20, 1, true, -Math.PI * 0.45, Math.PI * 0.9), waterMat);
    wave.rotation.x = Math.PI * 0.12;
    wave.position.set(0, 0.95, -0.45);
    waterWaveGroup.add(wave);
    for (let i = 0; i < 3; i++) {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(1.15 + i * 0.42, 0.085, 8, 28), i % 2 === 0 ? foamMat : waterMat);
      ring.rotation.x = Math.PI / 2 + (i - 1) * 0.25;
      ring.position.y = 0.42 + i * 0.48;
      waterWaveGroup.add(ring);
    }
    abilityGroup.add(waterWaveGroup);
  } else if (spec.abilityId === 'money_4x') {
    money4xGroup = new THREE.Group();
    money4xGroup.position.set(0, 1.1, 0);
    const goldMat = new THREE.MeshStandardMaterial({
      color: 0xfacc15,
      emissive: 0xf59e0b,
      emissiveIntensity: 1.25,
      roughness: 0.12,
      metalness: 0.9,
      transparent: true,
      opacity: 0.9,
    });
    const greenMat = new THREE.MeshStandardMaterial({
      color: 0x4ade80,
      emissive: 0x22c55e,
      emissiveIntensity: 0.85,
      transparent: true,
      opacity: 0.72,
    });
    for (let i = 0; i < 2; i++) {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(1.3 + i * 0.42, 0.065, 8, 30), i === 0 ? goldMat : greenMat);
      ring.rotation.x = Math.PI / 2 + (i === 0 ? 0.35 : -0.35);
      money4xGroup.add(ring);
    }
    for (let k = 0; k < 6; k++) {
      const a = (k * Math.PI * 2) / 6;
      const coin = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.07, 12), goldMat);
      coin.position.set(Math.cos(a) * 1.55, 0, Math.sin(a) * 1.55);
      coin.rotation.z = Math.PI / 2;
      money4xGroup.add(coin);
    }
    abilityGroup.add(money4xGroup);
  } else if (spec.abilityId === 'fire_storm') {
    fireStormGroup = new THREE.Group();
    const fireMat = new THREE.MeshStandardMaterial({
      color: 0xf97316,
      emissive: 0xea580c,
      emissiveIntensity: 1.35,
      roughness: 0.14,
      transparent: true,
      opacity: 0.78,
      side: THREE.DoubleSide,
    });
    const coreMat = new THREE.MeshStandardMaterial({
      color: 0xfef08a,
      emissive: 0xfacc15,
      emissiveIntensity: 1.5,
      roughness: 0.1,
      transparent: true,
      opacity: 0.9,
    });
    // Sweeping crescent fire wall ahead + spinning blazing ember rings!
    const arc = new THREE.Mesh(
      new THREE.CylinderGeometry(2.05, 2.05, 1.5, 18, 1, true, -Math.PI * 0.42, Math.PI * 0.84),
      fireMat
    );
    arc.rotation.x = Math.PI * 0.14;
    arc.position.set(0, 0.98, -0.45);
    fireStormGroup.add(arc);
    for (let i = 0; i < 3; i++) {
      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(1.1 + i * 0.42, 0.075, 8, 28),
        i % 2 === 0 ? coreMat : fireMat
      );
      ring.rotation.x = Math.PI / 2 + (i - 1) * 0.28;
      ring.position.y = 0.45 + i * 0.45;
      fireStormGroup.add(ring);
    }
    for (let k = 0; k < 6; k++) {
      const a = (k * Math.PI * 2) / 6;
      const ember = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.62, 6), k % 2 === 0 ? coreMat : fireMat);
      ember.position.set(Math.cos(a) * 1.48, 0.95 + (k % 2) * 0.35, Math.sin(a) * 1.48);
      ember.rotation.x = Math.PI * 0.15;
      fireStormGroup.add(ember);
    }
    abilityGroup.add(fireStormGroup);
  } else if (spec.abilityId === 'high_jump') {
    highJumpGroup = new THREE.Group();
    const limeMat = new THREE.MeshStandardMaterial({
      color: 0xa3e635,
      emissive: 0x84cc16,
      emissiveIntensity: 1.15,
      roughness: 0.18,
      transparent: true,
      opacity: 0.85,
    });
    const goldMat = new THREE.MeshStandardMaterial({
      color: 0xfde047,
      emissive: 0xfacc15,
      emissiveIntensity: 1.05,
      transparent: true,
      opacity: 0.8,
    });
    for (let i = 0; i < 3; i++) {
      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(0.78 + i * 0.28, 0.055, 8, 26),
        i % 2 === 0 ? limeMat : goldMat
      );
      ring.rotation.x = Math.PI / 2;
      ring.position.y = 0.12 + i * 0.28;
      highJumpGroup.add(ring);
    }
    abilityGroup.add(highJumpGroup);
  } else if (spec.abilityId === 'pappu_og') {
    pappuOgGroup = new THREE.Group();
    const redMat = new THREE.MeshStandardMaterial({
      color: 0xdc2626,
      emissive: 0x991b1b,
      emissiveIntensity: 0.9,
      roughness: 0.16,
      metalness: 0.85,
      transparent: true,
      opacity: 0.82,
      side: THREE.DoubleSide,
    });
    const goldMat = new THREE.MeshStandardMaterial({
      color: 0xfacc15,
      emissive: 0xf59e0b,
      emissiveIntensity: 1.35,
      roughness: 0.12,
      metalness: 0.9,
      transparent: true,
      opacity: 0.88,
    });
    const cyanMat = new THREE.MeshStandardMaterial({
      color: 0x7dd3fc,
      emissive: 0x38bdf8,
      emissiveIntensity: 1.65,
      roughness: 0.08,
      transparent: true,
      opacity: 0.9,
    });
    // Repulsor flight wings + glowing arc-reactor orbit rings + energy shield shell
    for (const s of [-1, 1]) {
      const wing = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.42, 0.08), redMat);
      wing.position.set(s * 1.12, 1.28, 0.25);
      wing.rotation.z = s * 0.2;
      wing.rotation.y = s * -0.18;
      pappuOgGroup.add(wing);
      const trim = new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.14, 0.1), goldMat);
      trim.position.set(s * 1.02, 1.44, 0.26);
      trim.rotation.z = s * 0.22;
      pappuOgGroup.add(trim);
      const jet = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.95, 10), cyanMat);
      jet.rotation.x = Math.PI / 2;
      jet.position.set(s * 0.18, 0.1, 0.55);
      pappuOgGroup.add(jet);
    }
    for (let i = 0; i < 3; i++) {
      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(1.32 + i * 0.42, 0.07, 8, 32),
        i === 1 ? cyanMat : goldMat
      );
      ring.position.y = 1.05;
      ring.rotation.x = Math.PI / 2 + (i - 1) * 0.45;
      pappuOgGroup.add(ring);
    }
    const shell = new THREE.Mesh(
      new THREE.IcosahedronGeometry(1.26, 1),
      new THREE.MeshStandardMaterial({
        color: 0x38bdf8,
        emissive: 0x38bdf8,
        emissiveIntensity: 0.7,
        transparent: true,
        opacity: 0.2,
      })
    );
    shell.position.set(0, 1.02, 0);
    pappuOgGroup.add(shell);
    abilityGroup.add(pappuOgGroup);
  } else if (spec.abilityId === 'fart_man') {
    fartClouds = new THREE.Group();
    const gasDarkMat = new THREE.MeshStandardMaterial({
      color: 0x4d7c0f,
      emissive: 0x65a30d,
      emissiveIntensity: 0.72,
      roughness: 0.85,
      transparent: true,
      opacity: 0.72,
    });
    const gasBrightMat = new THREE.MeshStandardMaterial({
      color: 0xa3e635,
      emissive: 0x84cc16,
      emissiveIntensity: 0.95,
      roughness: 0.65,
      transparent: true,
      opacity: 0.62,
    });
    const puffSpecs: [number, number, number, number, boolean][] = [
      [0, 0.78, 0.62, 0.42, true],
      [-0.36, 0.7, 0.88, 0.36, false],
      [0.34, 0.82, 0.92, 0.38, false],
      [0, 0.92, 1.18, 0.5, true],
      [-0.45, 0.65, 1.48, 0.42, true],
      [0.42, 0.98, 1.54, 0.46, false],
      [0, 0.74, 1.88, 0.58, false],
      [-0.22, 1.05, 2.22, 0.4, true],
      [0.25, 0.62, 2.28, 0.36, true],
    ];
    for (const [px, py, pz, r, bright] of puffSpecs) {
      const puff = new THREE.Mesh(
        new THREE.DodecahedronGeometry(r, 1),
        bright ? gasBrightMat : gasDarkMat
      );
      puff.position.set(px, py, pz);
      fartClouds.add(puff);
    }
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(0.95, 0.06, 8, 24),
      gasBrightMat
    );
    ring.rotation.x = Math.PI / 2;
    ring.position.set(0, 0.72, 0.15);
    fartClouds.add(ring);
    abilityGroup.add(fartClouds);
  } else {
    const domeMat = new THREE.MeshStandardMaterial({
      color: spec.secondaryNum,
      emissive: spec.accentNum,
      emissiveIntensity: 0.65,
      roughness: 0.15,
      metalness: 0.3,
      transparent: true,
      opacity: 0.34,
    });
    shieldDome = new THREE.Mesh(new THREE.IcosahedronGeometry(1.22, 1), domeMat);
    shieldDome.position.set(0, 1.02, 0);
    abilityGroup.add(shieldDome);
  }

  const shadowGeo = new THREE.CircleGeometry(0.75, 20);
  const shadowMat = new THREE.MeshBasicMaterial({
    map: textures.contactShadowMap,
    transparent: true,
    depthWrite: false,
    opacity: 0.58,
  });
  const shadowDisc = new THREE.Mesh(shadowGeo, shadowMat);
  shadowDisc.rotation.x = -Math.PI / 2;
  shadowDisc.position.y = 0.03;

  return {
    root,
    bodyPivot,
    headPivot,
    leftArm,
    rightArm,
    leftLeg,
    rightLeg,
    abilityGroup,
    wingsGroup,
    magnetRings,
    dashCone,
    ghostHalo,
    clockRings,
    shieldDome,
    tornadoGroup,
    rocketFlames,
    coinStormRings,
    thunderAura,
    novaGroup,
    waterWaveGroup,
    money4xGroup,
    fireStormGroup,
    highJumpGroup,
    fartClouds,
    ratTail,
    pappuOgGroup,
    materialsToFade,
    shadowDisc,
    skinMaterials: {
      jacket: jacketMat,
      accent: accentMat,
      secondary: secondaryMat,
      pants: pantsMat,
      shoe: shoeMat,
      baseSpec: spec,
    },
  };
}

export function applySkinToRig(rig: CharacterRig, skinId: SkinId): void {
  const { jacket, accent, secondary, pants, shoe, baseSpec } = rig.skinMaterials;
  if (skinId === 'default') {
    const iron = baseSpec.abilityId === 'pappu_og';
    jacket.color.setHex(baseSpec.jacketNum);
    jacket.emissive.setHex(0x000000);
    jacket.emissiveIntensity = 0;
    jacket.roughness = iron ? 0.24 : 0.56;
    jacket.metalness = iron ? 0.78 : 0.14;

    accent.color.setHex(baseSpec.accentNum);
    accent.emissive.setHex(baseSpec.accentNum);
    accent.emissiveIntensity = iron ? 0.2 : 0.12;
    accent.roughness = iron ? 0.22 : 0.34;
    accent.metalness = iron ? 0.88 : 0.25;

    secondary.color.setHex(baseSpec.secondaryNum);
    secondary.emissive.setHex(baseSpec.secondaryNum);
    secondary.emissiveIntensity = iron ? 1.25 : 0.18;
    secondary.roughness = iron ? 0.2 : 0.28;
    secondary.metalness = 0.6;

    pants.color.setHex(baseSpec.pantsNum);
    pants.emissive.setHex(0x000000);
    pants.emissiveIntensity = 0;
    pants.roughness = iron ? 0.26 : 0.82;
    pants.metalness = iron ? 0.76 : 0.04;

    shoe.color.setHex(baseSpec.shoeNum);
    shoe.emissive.setHex(0x000000);
    shoe.emissiveIntensity = 0;
    shoe.roughness = 0.42;
    shoe.metalness = 0.12;
    return;
  }

  const s = getSkin(skinId);
  jacket.color.setHex(s.jacketNum);
  jacket.emissive.setHex(s.jacketNum);
  jacket.emissiveIntensity = s.emissiveIntensity * 0.45;
  jacket.roughness = s.roughness;
  jacket.metalness = s.metalness;

  accent.color.setHex(s.accentNum);
  accent.emissive.setHex(s.accentNum);
  accent.emissiveIntensity = s.emissiveIntensity;
  accent.roughness = Math.max(0.12, s.roughness * 0.85);
  accent.metalness = Math.min(0.95, s.metalness + 0.15);

  secondary.color.setHex(s.secondaryNum);
  secondary.emissive.setHex(s.secondaryNum);
  secondary.emissiveIntensity = s.emissiveIntensity * 0.9;
  secondary.roughness = Math.max(0.1, s.roughness * 0.75);
  secondary.metalness = Math.min(0.98, s.metalness + 0.2);

  pants.color.setHex(s.pantsNum);
  pants.emissive.setHex(s.pantsNum);
  pants.emissiveIntensity = s.emissiveIntensity * 0.2;
  pants.roughness = Math.min(0.75, s.roughness + 0.18);
  pants.metalness = Math.max(0.08, s.metalness * 0.7);

  shoe.color.setHex(s.shoeNum);
  shoe.emissive.setHex(s.shoeNum);
  shoe.emissiveIntensity = s.emissiveIntensity * 0.4;
  shoe.roughness = Math.max(0.15, s.roughness * 0.85);
  shoe.metalness = Math.min(0.92, s.metalness + 0.12);
}

export function createChaserRig(textures: ProceduralTexturePack): ChaserRig {
  const root = new THREE.Group();
  const bodyPivot = new THREE.Group();
  root.add(bodyPivot);

  const uniformMat = new THREE.MeshStandardMaterial({ color: 0x1e3a5f, roughness: 0.62, metalness: 0.14 });
  const pantsMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.78, metalness: 0.08 });
  const skinMat = new THREE.MeshStandardMaterial({ color: 0xd8a27c, roughness: 0.78, metalness: 0.02 });
  const hiVisMat = new THREE.MeshStandardMaterial({
    color: 0xfacc15,
    emissive: 0xf59e0b,
    emissiveIntensity: 0.28,
    roughness: 0.35,
  });
  const capMat = new THREE.MeshStandardMaterial({ color: 0x0f294a, roughness: 0.5, metalness: 0.2 });
  const torchMat = new THREE.MeshStandardMaterial({
    color: 0xfef9c3,
    emissive: 0xfde047,
    emissiveIntensity: 1.5,
    roughness: 0.1,
  });
  const bootMat = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.52, metalness: 0.15 });

  const makeLeg = (side: -1 | 1) => {
    const leg = new THREE.Group();
    leg.position.set(side * 0.19, 0.88, 0);
    const thigh = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.105, 0.72, 10), pantsMat);
    thigh.position.y = -0.36;
    thigh.castShadow = true;
    leg.add(thigh);
    const boot = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.18, 0.42), bootMat);
    boot.position.set(0, -0.78, -0.05);
    boot.castShadow = true;
    leg.add(boot);
    return leg;
  };
  const leftLeg = makeLeg(-1);
  const rightLeg = makeLeg(1);
  bodyPivot.add(leftLeg, rightLeg);

  // Stockier inspector torso with hi-vis safety belt & badge
  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.68, 0.38), uniformMat);
  torso.position.y = 1.22;
  torso.castShadow = true;
  bodyPivot.add(torso);

  const belt = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.1, 0.4), hiVisMat);
  belt.position.y = 0.96;
  bodyPivot.add(belt);

  const sash = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.62, 0.4), hiVisMat);
  sash.position.set(0.16, 1.24, 0);
  sash.rotation.z = -0.45;
  bodyPivot.add(sash);

  const makeArm = (side: -1 | 1) => {
    const arm = new THREE.Group();
    arm.position.set(side * 0.44, 1.46, 0);
    const sleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.082, 0.5, 8), uniformMat);
    sleeve.position.y = -0.22;
    sleeve.castShadow = true;
    arm.add(sleeve);
    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 8), skinMat);
    hand.position.y = -0.5;
    arm.add(hand);
    return arm;
  };
  const leftArm = makeArm(-1);
  const rightArm = makeArm(1);

  // Glowing flashlight in right hand pointing ahead at the runner
  const torchBody = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.045, 0.32, 8), bootMat);
  torchBody.rotation.x = Math.PI / 2;
  torchBody.position.set(0, -0.52, -0.14);
  rightArm.add(torchBody);
  const lens = new THREE.Mesh(new THREE.CircleGeometry(0.055, 10), torchMat);
  lens.position.set(0, -0.52, -0.31);
  lens.rotation.y = Math.PI;
  rightArm.add(lens);

  bodyPivot.add(leftArm, rightArm);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.24, 12, 10), skinMat);
  head.position.set(0, 1.78, 0);
  head.castShadow = true;
  bodyPivot.add(head);

  // Peaked officer cap + badge
  const capCrown = new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.24, 0.16, 12), capMat);
  capCrown.position.set(0, 1.98, 0.01);
  bodyPivot.add(capCrown);
  const capVisor = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.04, 0.22), bootMat);
  capVisor.position.set(0, 1.9, -0.2);
  bodyPivot.add(capVisor);
  const badge = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.09, 0.04), hiVisMat);
  badge.position.set(0, 2.0, -0.25);
  bodyPivot.add(badge);

  // Determined mustache
  const stache = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.05, 0.07), bootMat);
  stache.position.set(0, 1.71, -0.22);
  bodyPivot.add(stache);

  const shadowGeo = new THREE.CircleGeometry(0.82, 18);
  const shadowMat = new THREE.MeshBasicMaterial({
    map: textures.contactShadowMap,
    transparent: true,
    depthWrite: false,
    opacity: 0.56,
  });
  const shadowDisc = new THREE.Mesh(shadowGeo, shadowMat);
  shadowDisc.rotation.x = -Math.PI / 2;
  shadowDisc.position.y = 0.03;

  return {
    root,
    bodyPivot,
    leftArm,
    rightArm,
    leftLeg,
    rightLeg,
    shadowDisc,
  };
}

export function createUmarVillainMesh(): THREE.Group {
  const g = new THREE.Group();
  const coatMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.62, metalness: 0.25 });
  const armorMat = new THREE.MeshStandardMaterial({
    color: 0x0284c7,
    emissive: 0x0ea5e9,
    emissiveIntensity: 0.45,
    roughness: 0.22,
    metalness: 0.72,
  });
  const iceMat = new THREE.MeshStandardMaterial({
    color: 0xbae6fd,
    emissive: 0x38bdf8,
    emissiveIntensity: 0.7,
    roughness: 0.14,
    metalness: 0.4,
    transparent: true,
    opacity: 0.9,
  });
  const eyeMat = new THREE.MeshBasicMaterial({ color: 0x67e8f9 });

  // Sweeping dark frost coat torso
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.88, 2.05, 8), coatMat);
  body.position.y = 1.25;
  body.castShadow = true;
  g.add(body);

  // Armored chest plate
  const chest = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.72, 0.66), armorMat);
  chest.position.y = 1.92;
  g.add(chest);

  // Shoulder pauldrons with ice spikes
  for (const s of [-1, 1]) {
    const pad = new THREE.Mesh(new THREE.DodecahedronGeometry(0.36, 0), iceMat);
    pad.position.set(s * 0.76, 2.15, 0);
    g.add(pad);

    const shard = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.72, 6), iceMat);
    shard.name = s === -1 ? 'umarCrystalL' : 'umarCrystalR';
    shard.position.set(s * 1.32, 2.4, 0.1);
    shard.rotation.z = s * -0.4;
    g.add(shard);
  }

  // Head + horned ice crown + glowing cyan eyes
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.42, 12, 10), coatMat);
  head.position.y = 2.68;
  g.add(head);

  for (const s of [-1, 1]) {
    const eye = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.08, 0.1), eyeMat);
    eye.position.set(s * 0.16, 2.7, 0.36);
    g.add(eye);

    const horn = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.56, 6), iceMat);
    horn.position.set(s * 0.28, 3.12, 0.04);
    horn.rotation.z = s * -0.32;
    g.add(horn);
  }

  const centerCrown = new THREE.Mesh(new THREE.ConeGeometry(0.15, 0.7, 6), iceMat);
  centerCrown.position.set(0, 3.24, 0.05);
  g.add(centerCrown);

  // Hovering ice base ring
  const hoverRing = new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.09, 8, 22), iceMat);
  hoverRing.rotation.x = Math.PI / 2;
  hoverRing.position.y = 0.22;
  g.add(hoverRing);

  return g;
}

export function createIceWallMesh(): THREE.Group {
  const g = new THREE.Group();
  const baseMat = new THREE.MeshStandardMaterial({ color: 0xe0f2fe, roughness: 0.5, metalness: 0.15 });
  const slabMat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    emissive: 0x0284c7,
    emissiveIntensity: 0.35,
    roughness: 0.12,
    metalness: 0.35,
    transparent: true,
    opacity: 0.86,
  });
  const spikeMat = new THREE.MeshStandardMaterial({
    color: 0xbae6fd,
    emissive: 0x7dd3fc,
    emissiveIntensity: 0.45,
    roughness: 0.1,
    metalness: 0.45,
  });

  // Heavy frosted base bank
  const base = new THREE.Mesh(new THREE.BoxGeometry(2.78, 0.44, 1.05), baseMat);
  base.position.y = 0.22;
  base.receiveShadow = true;
  g.add(base);

  // Main glacier wall slab
  const slab = new THREE.Mesh(new THREE.BoxGeometry(2.68, 2.38, 0.78), slabMat);
  slab.position.y = 1.48;
  slab.castShadow = true;
  g.add(slab);

  // Jagged ice spikes crowning the top
  const xs = [-0.95, -0.32, 0.32, 0.95];
  xs.forEach((sx, i) => {
    const h = 0.72 + (i % 2) * 0.34;
    const spike = new THREE.Mesh(new THREE.ConeGeometry(0.32, h, 5), spikeMat);
    spike.position.set(sx, 2.62 + h * 0.42, (i % 2 === 0 ? 0.08 : -0.08));
    spike.rotation.y = i * 0.7;
    g.add(spike);
  });

  return g;
}

export function createFireOrbMesh(): THREE.Group {
  const g = new THREE.Group();
  const outerMat = new THREE.MeshStandardMaterial({
    color: 0xf97316,
    emissive: 0xea580c,
    emissiveIntensity: 1.25,
    roughness: 0.18,
    transparent: true,
    opacity: 0.92,
  });
  const coreMat = new THREE.MeshStandardMaterial({
    color: 0xfef08a,
    emissive: 0xfacc15,
    emissiveIntensity: 1.4,
    roughness: 0.1,
  });
  const ringMat = new THREE.MeshBasicMaterial({
    color: 0xfb923c,
    transparent: true,
    opacity: 0.65,
  });

  const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.34, 1), coreMat);
  g.add(core);

  const flameTop = new THREE.Mesh(new THREE.ConeGeometry(0.38, 0.88, 7), outerMat);
  flameTop.position.y = 0.24;
  g.add(flameTop);

  const halo = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.048, 8, 22), ringMat);
  halo.name = 'fireHalo';
  g.add(halo);

  return g;
}

export function createZakiVillainMesh(): THREE.Group {
  const g = new THREE.Group();
  const obsidianMat = new THREE.MeshStandardMaterial({ color: 0x1c1917, roughness: 0.65, metalness: 0.3 });
  const magmaArmorMat = new THREE.MeshStandardMaterial({
    color: 0xdc2626,
    emissive: 0xea580c,
    emissiveIntensity: 0.55,
    roughness: 0.28,
    metalness: 0.55,
  });
  const lavaMat = new THREE.MeshStandardMaterial({
    color: 0xfb923c,
    emissive: 0xf97316,
    emissiveIntensity: 1.05,
    roughness: 0.16,
    metalness: 0.35,
    transparent: true,
    opacity: 0.92,
  });
  const eyeMat = new THREE.MeshBasicMaterial({ color: 0xfef08a });

  // Broad obsidian volcanic torso
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.92, 2.1, 7), obsidianMat);
  body.position.y = 1.25;
  body.castShadow = true;
  g.add(body);

  // Glowing magma chest core
  const chest = new THREE.Mesh(new THREE.BoxGeometry(1.24, 0.78, 0.68), magmaArmorMat);
  chest.position.y = 1.92;
  g.add(chest);

  const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.28, 0), lavaMat);
  core.position.set(0, 1.92, 0.38);
  g.add(core);

  // Molten shoulder boulders + orbiting ember crystals
  for (const s of [-1, 1]) {
    const pad = new THREE.Mesh(new THREE.DodecahedronGeometry(0.4, 0), obsidianMat);
    pad.position.set(s * 0.82, 2.18, 0);
    g.add(pad);

    const shard = new THREE.Mesh(new THREE.OctahedronGeometry(0.26, 0), lavaMat);
    shard.name = s === -1 ? 'zakiOrbL' : 'zakiOrbR';
    shard.position.set(s * 1.38, 2.45, 0.1);
    g.add(shard);
  }

  // Head + jagged lava horns + blazing yellow eyes
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.44, 12, 10), obsidianMat);
  head.position.y = 2.7;
  g.add(head);

  for (const s of [-1, 1]) {
    const eye = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.09, 0.1), eyeMat);
    eye.position.set(s * 0.17, 2.72, 0.37);
    g.add(eye);

    const horn = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.66, 5), lavaMat);
    horn.position.set(s * 0.32, 3.16, 0.04);
    horn.rotation.z = s * -0.42;
    g.add(horn);
  }

  // Hovering magma ring
  const hoverRing = new THREE.Mesh(new THREE.TorusGeometry(1.05, 0.1, 8, 22), lavaMat);
  hoverRing.rotation.x = Math.PI / 2;
  hoverRing.position.y = 0.24;
  g.add(hoverRing);

  return g;
}

export function createMagmaWallMesh(): THREE.Group {
  const g = new THREE.Group();
  const baseMat = new THREE.MeshStandardMaterial({ color: 0x292524, roughness: 0.85, metalness: 0.15 });
  const slabMat = new THREE.MeshStandardMaterial({
    color: 0xea580c,
    emissive: 0xdc2626,
    emissiveIntensity: 0.72,
    roughness: 0.3,
    metalness: 0.28,
  });
  const veinMat = new THREE.MeshStandardMaterial({
    color: 0xfef08a,
    emissive: 0xf97316,
    emissiveIntensity: 1.35,
    roughness: 0.18,
  });

  // Volcanic rock base
  const base = new THREE.Mesh(new THREE.BoxGeometry(2.78, 0.48, 1.05), baseMat);
  base.position.y = 0.24;
  base.receiveShadow = true;
  g.add(base);

  // Main molten rock wall slab
  const slab = new THREE.Mesh(new THREE.BoxGeometry(2.68, 2.28, 0.78), slabMat);
  slab.position.y = 1.48;
  slab.castShadow = true;
  g.add(slab);

  // Glowing horizontal magma crack band
  const band = new THREE.Mesh(new THREE.BoxGeometry(2.72, 0.28, 0.82), veinMat);
  band.position.y = 1.5;
  g.add(band);

  // Obsidian & ember spikes across top
  const xs = [-0.95, -0.32, 0.32, 0.95];
  xs.forEach((sx, i) => {
    const h = 0.62 + (i % 2) * 0.28;
    const spike = new THREE.Mesh(
      new THREE.ConeGeometry(0.32, h, 5),
      i % 2 === 0 ? baseMat : veinMat
    );
    spike.position.set(sx, 2.58 + h * 0.4, i % 2 === 0 ? 0.06 : -0.06);
    spike.rotation.y = i * 0.7;
    g.add(spike);
  });

  return g;
}

export function createWaterOrbMesh(): THREE.Group {
  const g = new THREE.Group();
  const outerMat = new THREE.MeshStandardMaterial({
    color: 0x0ea5e9,
    emissive: 0x0284c7,
    emissiveIntensity: 1.1,
    roughness: 0.14,
    transparent: true,
    opacity: 0.9,
  });
  const coreMat = new THREE.MeshStandardMaterial({
    color: 0xe0f2fe,
    emissive: 0x38bdf8,
    emissiveIntensity: 1.35,
    roughness: 0.1,
  });
  const ringMat = new THREE.MeshBasicMaterial({
    color: 0x7dd3fc,
    transparent: true,
    opacity: 0.7,
  });

  const core = new THREE.Mesh(new THREE.SphereGeometry(0.36, 12, 10), coreMat);
  g.add(core);

  const tip = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.68, 10), outerMat);
  tip.position.y = 0.28;
  g.add(tip);

  const halo = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.048, 8, 22), ringMat);
  halo.name = 'waterHalo';
  g.add(halo);

  return g;
}

export function createTrainMesh(
  colorHex: number,
  stripeHex: number,
  isMoving: boolean,
  hasRamp = false
): THREE.Group {
  const g = new THREE.Group();
  const bodyMat = new THREE.MeshStandardMaterial({ color: colorHex, roughness: 0.34, metalness: 0.45 });
  const stripeMat = new THREE.MeshStandardMaterial({ color: stripeHex, roughness: 0.42, metalness: 0.2 });
  const roofMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.58, metalness: 0.35 });
  const darkMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.48, metalness: 0.6 });
  const glassMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.12, metalness: 0.85 });
  const headlightMat = new THREE.MeshStandardMaterial({
    color: isMoving ? 0xfef08a : 0xfffbeb,
    emissive: isMoving ? 0xfacc15 : 0xfde68a,
    emissiveIntensity: isMoving ? 1.8 : 0.6,
    roughness: 0.1,
  });
  const tailMat = new THREE.MeshStandardMaterial({
    color: 0xfca5a5,
    emissive: 0xef4444,
    emissiveIntensity: 1.0,
    roughness: 0.2,
  });

  const chassis = new THREE.Mesh(new THREE.BoxGeometry(2.34, 0.55, 11.7), darkMat);
  chassis.position.y = 0.45;
  chassis.castShadow = true;
  chassis.receiveShadow = true;
  g.add(chassis);

  const shell = new THREE.Mesh(new THREE.BoxGeometry(2.42, 2.35, 11.6), bodyMat);
  shell.position.y = 1.9;
  shell.castShadow = true;
  shell.receiveShadow = true;
  g.add(shell);

  const stripe = new THREE.Mesh(new THREE.BoxGeometry(2.46, 0.44, 11.62), stripeMat);
  stripe.position.y = 1.5;
  g.add(stripe);

  const roof = new THREE.Mesh(new THREE.BoxGeometry(2.26, 0.32, 11.4), roofMat);
  roof.position.y = 3.22;
  roof.receiveShadow = true;
  g.add(roof);

  for (const rz of [-3.2, 0.6, 3.6]) {
    const ac = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.22, 1.55), darkMat);
    ac.position.set(0, 3.45, rz);
    g.add(ac);
  }

  const frontGlass = new THREE.Mesh(new THREE.BoxGeometry(1.98, 0.92, 0.08), glassMat);
  frontGlass.position.set(0, 2.28, 5.8);
  g.add(frontGlass);

  const signBar = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.26, 0.08), headlightMat);
  signBar.position.set(0, 2.92, 5.8);
  g.add(signBar);

  for (const sx of [-0.75, 0.75]) {
    const lamp = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.12, 12), isMoving ? headlightMat : tailMat);
    lamp.rotation.x = Math.PI / 2;
    lamp.position.set(sx, 1.08, 5.82);
    g.add(lamp);
  }

  const bumper = new THREE.Mesh(new THREE.BoxGeometry(2.38, 0.28, 0.22), darkMat);
  bumper.position.set(0, 0.56, 5.88);
  g.add(bumper);

  for (const side of [-1, 1]) {
    for (let wz = -4.2; wz <= 4.2; wz += 2.1) {
      const win = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.78, 1.38), glassMat);
      win.position.set(side * 1.22, 2.26, wz);
      g.add(win);
    }
  }

  const wheelGeo = new THREE.CylinderGeometry(0.32, 0.32, 0.18, 10);
  wheelGeo.rotateZ(Math.PI / 2);
  for (const side of [-1, 1]) {
    for (const wz of [-4.2, -2.8, 2.8, 4.2]) {
      const wheel = new THREE.Mesh(wheelGeo, darkMat);
      wheel.position.set(side * 1.05, 0.32, wz);
      g.add(wheel);
    }
  }

  if (!isMoving && hasRamp) {
    addBoardingRamp(g, 2.34, 3.35, 5.6, 5.86, 0xf59e0b);
  }

  return g;
}

function addBoardingRamp(
  parent: THREE.Group,
  width: number,
  height: number,
  length: number,
  frontZ: number,
  accentHex: number
): void {
  const deckMat = new THREE.MeshStandardMaterial({
    color: 0x475569,
    roughness: 0.65,
    metalness: 0.55,
  });
  const sideMat = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    roughness: 0.52,
    metalness: 0.6,
  });
  const stripeMat = new THREE.MeshStandardMaterial({
    color: accentHex,
    emissive: accentHex,
    emissiveIntensity: 0.25,
    roughness: 0.4,
    metalness: 0.2,
  });

  // Solid triangular side support gussets so the ramp sits flush on the ground
  const triShape = new THREE.Shape();
  triShape.moveTo(0, 0);
  triShape.lineTo(length, 0);
  triShape.lineTo(0, height);
  triShape.closePath();

  const wedgeGeo = new THREE.ExtrudeGeometry(triShape, {
    depth: 0.14,
    bevelEnabled: true,
    bevelThickness: 0.02,
    bevelSize: 0.02,
    bevelSegments: 2,
  });
  // Rotate so X-axis (length) points toward +Z (toward the incoming player)
  wedgeGeo.rotateY(-Math.PI / 2);

  for (const side of [-1, 1]) {
    const wedge = new THREE.Mesh(wedgeGeo, sideMat);
    wedge.position.set(side * (width * 0.5 - 0.07) + 0.07, 0, frontZ);
    wedge.castShadow = true;
    wedge.receiveShadow = true;
    parent.add(wedge);
  }

  // Main sloped steel ramp deck
  const slopeLen = Math.hypot(length, height);
  const slopeAngle = Math.atan2(height, length);
  const deck = new THREE.Mesh(new THREE.BoxGeometry(width, 0.14, slopeLen), deckMat);
  deck.position.set(0, height * 0.5, frontZ + length * 0.5);
  deck.rotation.x = slopeAngle;
  deck.castShadow = true;
  deck.receiveShadow = true;
  parent.add(deck);

  // High-visibility yellow/amber anti-slip tread ribs running up the ramp
  const treadCount = Math.max(4, Math.floor(length / 0.85));
  for (let i = 0; i < treadCount; i++) {
    const t = (i + 0.5) / treadCount;
    const tread = new THREE.Mesh(new THREE.BoxGeometry(width * 0.86, 0.05, 0.24), stripeMat);
    tread.position.set(0, t * height + 0.08, frontZ + (1 - t) * length);
    tread.rotation.x = slopeAngle;
    parent.add(tread);
  }

  // Side guard rails
  for (const side of [-1, 1]) {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.18, slopeLen + 0.05), stripeMat);
    rail.position.set(side * (width * 0.5 - 0.055), height * 0.5 + 0.14, frontZ + length * 0.5);
    rail.rotation.x = slopeAngle;
    parent.add(rail);
  }
}

export function createHighwayCarMesh(
  colorHex: number,
  accentHex: number,
  isMoving: boolean,
  hasRamp = false
): THREE.Group {
  const g = new THREE.Group();
  const bodyMat = new THREE.MeshStandardMaterial({
    color: colorHex,
    roughness: 0.24,
    metalness: 0.58,
  });
  const trimMat = new THREE.MeshStandardMaterial({
    color: accentHex,
    roughness: 0.34,
    metalness: 0.42,
  });
  const glassMat = new THREE.MeshStandardMaterial({
    color: 0x0f172a,
    roughness: 0.08,
    metalness: 0.9,
  });
  const darkMat = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    roughness: 0.55,
    metalness: 0.4,
  });
  const rimMat = new THREE.MeshStandardMaterial({
    color: 0xe2e8f0,
    roughness: 0.22,
    metalness: 0.85,
  });
  const headMat = new THREE.MeshStandardMaterial({
    color: 0xfffbeb,
    emissive: 0xfef08a,
    emissiveIntensity: isMoving ? 2.1 : 0.7,
    roughness: 0.1,
  });
  const tailMat = new THREE.MeshStandardMaterial({
    color: 0xfca5a5,
    emissive: 0xef4444,
    emissiveIntensity: 1.5,
    roughness: 0.15,
  });

  // Lower chassis / body shell (5.2m long, 2.08m wide)
  const chassis = new THREE.Mesh(new THREE.BoxGeometry(2.08, 0.74, 5.1), bodyMat);
  chassis.position.y = 0.7;
  chassis.castShadow = true;
  chassis.receiveShadow = true;
  g.add(chassis);

  // Sporty racing stripe / beltline accent
  const stripe = new THREE.Mesh(new THREE.BoxGeometry(2.12, 0.16, 4.9), trimMat);
  stripe.position.y = 0.74;
  g.add(stripe);

  // Upper cabin greenhouse
  const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.78, 0.76, 2.75), bodyMat);
  cabin.position.set(0, 1.42, -0.25);
  cabin.castShadow = true;
  g.add(cabin);

  // Tinted windshield (facing player on +Z for oncoming cars) & rear glass
  const frontGlass = new THREE.Mesh(new THREE.BoxGeometry(1.62, 0.58, 0.14), glassMat);
  frontGlass.position.set(0, 1.4, 1.12);
  frontGlass.rotation.x = -0.28;
  g.add(frontGlass);

  const rearGlass = new THREE.Mesh(new THREE.BoxGeometry(1.62, 0.54, 0.14), glassMat);
  rearGlass.position.set(0, 1.4, -1.62);
  rearGlass.rotation.x = 0.28;
  g.add(rearGlass);

  // Side windows
  for (const side of [-1, 1]) {
    const win = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.48, 2.2), glassMat);
    win.position.set(side * 0.89, 1.42, -0.25);
    g.add(win);

    const mirror = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.12, 0.18), bodyMat);
    mirror.position.set(side * 1.1, 1.14, 0.92);
    g.add(mirror);
  }

  // Sport spoiler at back (-Z)
  const spoiler = new THREE.Mesh(new THREE.BoxGeometry(1.86, 0.1, 0.34), trimMat);
  spoiler.position.set(0, 1.18, -2.35);
  g.add(spoiler);

  // Bumpers + Grille
  const bumperF = new THREE.Mesh(new THREE.BoxGeometry(2.14, 0.24, 0.26), darkMat);
  bumperF.position.set(0, 0.42, 2.52);
  g.add(bumperF);

  const bumperB = new THREE.Mesh(new THREE.BoxGeometry(2.14, 0.24, 0.26), darkMat);
  bumperB.position.set(0, 0.42, -2.52);
  g.add(bumperB);

  const grille = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.28, 0.1), darkMat);
  grille.position.set(0, 0.62, 2.56);
  g.add(grille);

  // Glowing headlights on +Z (front facing runner) and red taillights on -Z
  for (const sx of [-0.72, 0.72]) {
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.18, 0.12), isMoving ? headMat : tailMat);
    head.position.set(sx, 0.76, 2.54);
    g.add(head);

    const tail = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.18, 0.12), tailMat);
    tail.position.set(sx, 0.78, -2.54);
    g.add(tail);
  }

  // 4 tires with metallic rims
  const tireGeo = new THREE.CylinderGeometry(0.38, 0.38, 0.28, 12);
  tireGeo.rotateZ(Math.PI / 2);
  const rimGeo = new THREE.CylinderGeometry(0.22, 0.22, 0.31, 10);
  rimGeo.rotateZ(Math.PI / 2);
  for (const side of [-1, 1]) {
    for (const wz of [-1.52, 1.52]) {
      const tire = new THREE.Mesh(tireGeo, darkMat);
      tire.position.set(side * 1.0, 0.38, wz);
      g.add(tire);

      const rim = new THREE.Mesh(rimGeo, rimMat);
      rim.position.set(side * 1.0, 0.38, wz);
      g.add(rim);
    }
  }

  if (!isMoving && hasRamp) {
    addBoardingRamp(g, 2.08, 1.85, 3.4, 2.58, 0xfbbf24);
  }

  return g;
}

export function createLowBarrierMesh(textures: ProceduralTexturePack): THREE.Group {
  const g = new THREE.Group();
  const baseMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.72, metalness: 0.1 });
  const poleMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.35, metalness: 0.72 });
  const boardMat = new THREE.MeshStandardMaterial({
    map: textures.barrierStripeMap,
    roughness: 0.45,
    metalness: 0.08,
  });
  const beaconMat = new THREE.MeshStandardMaterial({
    color: 0xfbbf24,
    emissive: 0xf59e0b,
    emissiveIntensity: 1.4,
    roughness: 0.2,
  });

  for (const s of [-1, 1]) {
    const foot = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.2, 0.62), baseMat);
    foot.position.set(s * 0.92, 0.1, 0);
    foot.castShadow = true;
    g.add(foot);

    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 1.06, 8), poleMat);
    post.position.set(s * 0.92, 0.56, 0);
    post.castShadow = true;
    g.add(post);

    const beacon = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.14, 10), beaconMat);
    beacon.position.set(s * 0.92, 1.12, 0);
    g.add(beacon);
  }

  const board = new THREE.Mesh(new THREE.BoxGeometry(2.26, 0.54, 0.14), boardMat);
  board.position.set(0, 0.76, 0);
  board.castShadow = true;
  board.receiveShadow = true;
  g.add(board);

  return g;
}

export function createHighBarrierMesh(textures: ProceduralTexturePack): THREE.Group {
  const g = new THREE.Group();
  const steelMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.38, metalness: 0.72 });
  const footMat = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.85, metalness: 0.1 });
  const signMat = new THREE.MeshStandardMaterial({
    map: textures.overheadSignMap,
    roughness: 0.4,
    metalness: 0.12,
  });

  for (const s of [-1, 1]) {
    const foot = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.24, 0.68), footMat);
    foot.position.set(s * 1.18, 0.12, 0);
    foot.castShadow = true;
    g.add(foot);

    const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.18, 2.95, 0.22), steelMat);
    pillar.position.set(s * 1.18, 1.56, 0);
    pillar.castShadow = true;
    g.add(pillar);
  }

  const topBeam = new THREE.Mesh(new THREE.BoxGeometry(2.68, 0.22, 0.28), steelMat);
  topBeam.position.set(0, 2.95, 0);
  topBeam.castShadow = true;
  g.add(topBeam);

  const signBoard = new THREE.Mesh(new THREE.BoxGeometry(2.26, 1.24, 0.18), signMat);
  signBoard.position.set(0, 1.84, 0);
  signBoard.castShadow = true;
  g.add(signBoard);

  return g;
}

export function createGoldCoinMesh(sharedGeo?: THREE.BufferGeometry): THREE.Group {
  const g = new THREE.Group();
  const goldMat = new THREE.MeshStandardMaterial({
    color: 0xfacc15,
    emissive: 0xd97706,
    emissiveIntensity: 0.28,
    roughness: 0.18,
    metalness: 0.88,
  });
  const rimMat = new THREE.MeshStandardMaterial({
    color: 0xfef08a,
    emissive: 0xf59e0b,
    emissiveIntensity: 0.22,
    roughness: 0.15,
    metalness: 0.94,
  });

  const disc = new THREE.Mesh(
    sharedGeo ?? new THREE.CylinderGeometry(0.38, 0.38, 0.1, 14),
    goldMat
  );
  disc.rotation.x = Math.PI / 2;
  g.add(disc);

  const innerRing = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.045, 6, 14), rimMat);
  g.add(innerRing);

  return g;
}

export function createPurpleCoinMesh(): THREE.Group {
  const g = new THREE.Group();
  const coreMat = new THREE.MeshStandardMaterial({
    color: 0xa855f7,
    emissive: 0x9333ea,
    emissiveIntensity: 0.95,
    roughness: 0.14,
    metalness: 0.72,
  });
  const rimMat = new THREE.MeshStandardMaterial({
    color: 0xf3e8ff,
    emissive: 0xc084fc,
    emissiveIntensity: 1.15,
    roughness: 0.1,
    metalness: 0.88,
  });
  const haloMat = new THREE.MeshBasicMaterial({
    color: 0xd8b4fe,
    transparent: true,
    opacity: 0.62,
  });

  const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.48, 0.16, 8), coreMat);
  disc.rotation.x = Math.PI / 2;
  g.add(disc);

  const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.24, 0), rimMat);
  g.add(gem);

  const outerRing = new THREE.Mesh(new THREE.TorusGeometry(0.64, 0.045, 8, 24), haloMat);
  outerRing.name = 'purpleHalo';
  g.add(outerRing);

  return g;
}

export function createTreeProp(mapId: MapId = 'city'): THREE.Group {
  const g = new THREE.Group();
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x6b4c35, roughness: 0.92, metalness: 0.02 });
  const leafDark = new THREE.MeshStandardMaterial({
    color:
      mapId === 'snow'
        ? 0x265947
        : mapId === 'rain'
          ? 0x1e4d34
          : mapId === 'highway'
            ? 0x5c6b2e
            : mapId === 'jungle'
              ? 0x166534
              : 0x2f7d4a,
    roughness: 0.82,
    metalness: 0.02,
  });
  const leafLight = new THREE.MeshStandardMaterial({
    color:
      mapId === 'snow'
        ? 0xf1f7fc
        : mapId === 'rain'
          ? 0x2d6947
          : mapId === 'highway'
            ? 0x9ab049
            : mapId === 'jungle'
              ? 0x4ade80
              : 0x4ca662,
    roughness: mapId === 'snow' ? 0.65 : 0.78,
    metalness: 0.02,
  });

  const trunkH = mapId === 'jungle' ? 3.2 : 2.2;
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.3, trunkH, 8), trunkMat);
  trunk.position.y = trunkH * 0.5;
  trunk.castShadow = true;
  g.add(trunk);

  const canopyY = mapId === 'jungle' ? 3.55 : 2.6;
  const c1 = new THREE.Mesh(new THREE.DodecahedronGeometry(mapId === 'jungle' ? 1.38 : 1.05, 0), leafDark);
  c1.position.set(0, canopyY, 0);
  c1.scale.set(mapId === 'jungle' ? 1.35 : 1.1, mapId === 'jungle' ? 0.82 : 0.92, mapId === 'jungle' ? 1.2 : 1.05);
  c1.castShadow = true;
  g.add(c1);

  const c2 = new THREE.Mesh(new THREE.DodecahedronGeometry(mapId === 'jungle' ? 0.95 : 0.75, 0), leafLight);
  c2.position.set(0.45, canopyY + 0.68, 0.25);
  g.add(c2);

  if (mapId === 'jungle') {
    const c3 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.85, 0), leafLight);
    c3.position.set(-0.62, canopyY + 0.42, -0.2);
    g.add(c3);
  }

  return g;
}

export function createLampPost(): THREE.Group {
  const g = new THREE.Group();
  const poleMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.42, metalness: 0.75 });
  const bulbMat = new THREE.MeshStandardMaterial({
    color: 0xfef9c3,
    emissive: 0xfde047,
    emissiveIntensity: 1.2,
    roughness: 0.2,
  });

  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.26, 0.5, 8), poleMat);
  base.position.y = 0.25;
  g.add(base);

  const post = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.11, 5.2, 8), poleMat);
  post.position.y = 2.85;
  post.castShadow = true;
  g.add(post);

  const arm = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.12, 0.12), poleMat);
  arm.position.set(0.65, 5.4, 0);
  g.add(arm);

  const lampHead = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.18, 0.34), bulbMat);
  lampHead.position.set(1.25, 5.3, 0);
  g.add(lampHead);

  return g;
}

export function createCatenaryArch(): THREE.Group {
  const g = new THREE.Group();
  const steelMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.45, metalness: 0.7 });
  for (const s of [-1, 1]) {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.32, 7.6, 0.32), steelMat);
    leg.position.set(s * 5.65, 3.8, 0);
    g.add(leg);
  }
  const cross = new THREE.Mesh(new THREE.BoxGeometry(11.62, 0.38, 0.38), steelMat);
  cross.position.set(0, 7.5, 0);
  g.add(cross);
  return g;
}
