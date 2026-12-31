import * as THREE from 'three';
import { MAPS, MapId } from './characters';

export interface ProceduralTexturePack {
  ballastMaps: Record<MapId, THREE.CanvasTexture>;
  ballastBump: THREE.CanvasTexture;
  platformMap: THREE.CanvasTexture;
  barrierStripeMap: THREE.CanvasTexture;
  overheadSignMap: THREE.CanvasTexture;
  contactShadowMap: THREE.CanvasTexture;
  skyMaps: Record<MapId, THREE.CanvasTexture>;
  buildingMaps: THREE.CanvasTexture[];
  dispose: () => void;
}

function finalizeTexture(
  canvas: HTMLCanvasElement,
  isColor: boolean,
  anisotropy: number,
  repeatX = 1,
  repeatY = 1
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = anisotropy;
  tex.needsUpdate = true;
  return tex;
}

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  return [canvas, ctx];
}

function createBallastCanvases(variant: MapId): { color: HTMLCanvasElement; bump?: HTMLCanvasElement } {
  const [c, ctx] = makeCanvas(512, 512);
  const needBump = variant === 'city';
  const bPair = needBump ? makeCanvas(512, 512) : null;
  const bctx = bPair ? bPair[1] : null;

  if (variant === 'snow') {
    ctx.fillStyle = '#dce8f2';
  } else if (variant === 'rain') {
    ctx.fillStyle = '#2d3748';
  } else if (variant === 'jungle') {
    ctx.fillStyle = '#3f5233';
  } else {
    ctx.fillStyle = '#5c5855';
  }
  ctx.fillRect(0, 0, 512, 512);
  if (bctx) {
    bctx.fillStyle = '#808080';
    bctx.fillRect(0, 0, 512, 512);
  }

  let seed = 1337;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };
  for (let i = 0; i < 4200; i++) {
    const x = rand() * 512;
    const y = rand() * 512;
    const r = 1 + rand() * 3.2;
    if (variant === 'snow') {
      const tone = 200 + Math.floor(rand() * 48);
      ctx.fillStyle = `rgb(${tone - 8}, ${tone}, ${Math.min(255, tone + 12)})`;
    } else if (variant === 'rain') {
      const tone = 34 + Math.floor(rand() * 38);
      ctx.fillStyle = `rgb(${tone}, ${tone + 6}, ${tone + 14})`;
    } else if (variant === 'jungle') {
      if (rand() > 0.42) {
        const g = 74 + Math.floor(rand() * 58);
        ctx.fillStyle = `rgb(${Math.floor(g * 0.65)}, ${g}, ${Math.floor(g * 0.45)})`;
      } else {
        const b = 58 + Math.floor(rand() * 42);
        ctx.fillStyle = `rgb(${b + 16}, ${b + 4}, ${b - 12})`;
      }
    } else {
      const tone = 72 + Math.floor(rand() * 54);
      ctx.fillStyle = `rgb(${tone + 6}, ${tone + 2}, ${tone - 3})`;
    }
    ctx.fillRect(x, y, r, r);
    if (bctx) {
      const bt = 60 + Math.floor(rand() * 140);
      bctx.fillStyle = `rgb(${bt},${bt},${bt})`;
      bctx.fillRect(x, y, r, r);
    }
  }

  // Subtle puddle glints on rain map
  if (variant === 'rain') {
    for (let i = 0; i < 24; i++) {
      const px = rand() * 440 + 36;
      const py = rand() * 480;
      const pw = 18 + rand() * 42;
      const ph = 10 + rand() * 24;
      ctx.fillStyle = 'rgba(148, 197, 255, 0.16)';
      ctx.beginPath();
      ctx.ellipse(px, py, pw, ph, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Timber railway sleepers
  for (let y = 16; y < 512; y += 64) {
    if (variant === 'snow') {
      ctx.fillStyle = '#5c6b7a';
      ctx.fillRect(10, y, 492, 22);
      ctx.fillStyle = '#f0f7fd';
      ctx.fillRect(10, y, 492, 9);
      ctx.fillStyle = '#3f4e5e';
      ctx.fillRect(10, y + 18, 492, 4);
    } else if (variant === 'rain') {
      ctx.fillStyle = '#202630';
      ctx.fillRect(10, y, 492, 22);
      ctx.fillStyle = '#3b4a5e';
      ctx.fillRect(10, y + 3, 492, 6);
      ctx.fillStyle = '#11151d';
      ctx.fillRect(10, y + 18, 492, 4);
    } else if (variant === 'jungle') {
      ctx.fillStyle = '#4a3520';
      ctx.fillRect(10, y, 492, 22);
      ctx.fillStyle = '#4d7c38';
      ctx.fillRect(10, y, 492, 6);
      ctx.fillStyle = '#2d1f12';
      ctx.fillRect(10, y + 18, 492, 4);
    } else {
      ctx.fillStyle = '#4c382a';
      ctx.fillRect(10, y, 492, 22);
      ctx.fillStyle = '#634836';
      ctx.fillRect(10, y + 3, 492, 7);
      ctx.fillStyle = '#332419';
      ctx.fillRect(10, y + 18, 492, 4);
    }

    if (bctx) {
      bctx.fillStyle = '#e0e0e0';
      bctx.fillRect(10, y, 492, 22);
      bctx.fillStyle = '#404040';
      bctx.fillRect(10, y + 22, 492, 4);
    }
  }

  if (variant !== 'snow') {
    ctx.fillStyle = variant === 'rain' ? 'rgba(10, 14, 22, 0.34)' : 'rgba(26, 22, 20, 0.24)';
    ctx.fillRect(48, 0, 74, 512);
    ctx.fillRect(219, 0, 74, 512);
    ctx.fillRect(390, 0, 74, 512);
  }

  return { color: c, bump: bPair ? bPair[0] : undefined };
}

function createHighwayAsphaltCanvas(): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(512, 512);
  // Dark sun-warmed tarmac base
  ctx.fillStyle = '#2d3138';
  ctx.fillRect(0, 0, 512, 512);

  let seed = 9001;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };
  for (let i = 0; i < 4800; i++) {
    const x = rand() * 512;
    const y = rand() * 512;
    const r = 1 + rand() * 2.4;
    const tone = 36 + Math.floor(rand() * 34);
    ctx.fillStyle = `rgb(${tone}, ${tone + 1}, ${tone + 4})`;
    ctx.fillRect(x, y, r, r);
  }

  // Subtle tire wear bands down the 3 lanes
  ctx.fillStyle = 'rgba(15, 18, 22, 0.28)';
  for (const lx of [84, 256, 428]) {
    ctx.fillRect(lx - 32, 0, 20, 512);
    ctx.fillRect(lx + 12, 0, 20, 512);
  }

  // Solid amber/yellow outer highway shoulder lines
  ctx.fillStyle = '#f59e0b';
  ctx.fillRect(14, 0, 10, 512);
  ctx.fillRect(488, 0, 10, 512);

  // Crisp dashed white lane dividers between lanes (-1 | 0 | 1)
  ctx.fillStyle = '#f1f5f9';
  for (let y = 16; y < 512; y += 128) {
    ctx.fillRect(166, y, 10, 70);
    ctx.fillRect(336, y, 10, 70);
  }
  return c;
}

function createPlatformCanvas(): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(256, 256);
  ctx.fillStyle = '#d4cbc0';
  ctx.fillRect(0, 0, 256, 256);

  ctx.strokeStyle = 'rgba(90, 82, 72, 0.24)';
  ctx.lineWidth = 3;
  for (let y = 0; y < 256; y += 64) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(256, y);
    ctx.stroke();
  }
  for (let x = 0; x < 256; x += 128) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 256);
    ctx.stroke();
  }

  ctx.fillStyle = '#f59e0b';
  ctx.fillRect(0, 0, 28, 256);
  ctx.fillStyle = '#d97706';
  for (let y = 10; y < 256; y += 24) {
    ctx.fillRect(6, y, 16, 10);
  }
  return c;
}

function createBarrierStripeCanvas(): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(256, 128);
  ctx.fillStyle = '#fff7ed';
  ctx.fillRect(0, 0, 256, 128);
  ctx.fillStyle = '#dc2626';
  for (let i = -128; i < 384; i += 48) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i + 24, 0);
    ctx.lineTo(i - 28, 128);
    ctx.lineTo(i - 52, 128);
    ctx.closePath();
    ctx.fill();
  }
  ctx.strokeStyle = '#7f1d1d';
  ctx.lineWidth = 6;
  ctx.strokeRect(3, 3, 250, 122);
  return c;
}

function createOverheadSignCanvas(): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(512, 192);
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(0, 0, 512, 192);

  const drawStrip = (yStart: number, h: number) => {
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, yStart, 512, h);
    ctx.clip();
    ctx.fillStyle = '#f59e0b';
    ctx.fillRect(0, yStart, 512, h);
    ctx.fillStyle = '#111827';
    for (let x = -64; x < 576; x += 44) {
      ctx.beginPath();
      ctx.moveTo(x, yStart);
      ctx.lineTo(x + 22, yStart);
      ctx.lineTo(x + 4, yStart + h);
      ctx.lineTo(x - 18, yStart + h);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  };
  drawStrip(0, 34);
  drawStrip(158, 34);

  ctx.fillStyle = '#fef3c7';
  ctx.font = '800 58px Outfit, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('▼  SLIDE  ▼', 256, 98);
  return c;
}

function createContactShadowCanvas(): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(128, 128);
  const grad = ctx.createRadialGradient(64, 64, 10, 64, 64, 58);
  grad.addColorStop(0, 'rgba(15, 18, 28, 0.58)');
  grad.addColorStop(0.55, 'rgba(15, 18, 28, 0.28)');
  grad.addColorStop(1, 'rgba(15, 18, 28, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);
  return c;
}

function createSkyCanvas(topHex: string, midHex: string, horizonHex: string): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(64, 512);
  const grad = ctx.createLinearGradient(0, 0, 0, 512);
  grad.addColorStop(0.0, topHex);
  grad.addColorStop(0.45, midHex);
  grad.addColorStop(0.78, horizonHex);
  grad.addColorStop(1.0, horizonHex);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 64, 512);
  return c;
}

function createBuildingCanvas(wallHex: string, trimHex: string, windowLitHex: string): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(256, 512);
  ctx.fillStyle = wallHex;
  ctx.fillRect(0, 0, 256, 512);

  ctx.fillStyle = trimHex;
  for (let y = 0; y < 512; y += 64) {
    ctx.fillRect(0, y, 256, 8);
  }

  let seed = wallHex.charCodeAt(1) * 101 + trimHex.charCodeAt(2) * 37;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };

  for (let row = 0; row < 8; row++) {
    for (let col = 0; col < 4; col++) {
      const wx = 18 + col * 60;
      const wy = 18 + row * 64;
      const lit = rand() > 0.62;
      ctx.fillStyle = lit ? windowLitHex : '#2a3a52';
      ctx.fillRect(wx, wy, 36, 36);
      ctx.fillStyle = lit ? 'rgba(255,255,255,0.35)' : 'rgba(180,215,245,0.22)';
      ctx.fillRect(wx + 3, wy + 3, 12, 30);
    }
  }
  return c;
}

export function createProceduralTexturePack(renderer: THREE.WebGLRenderer): ProceduralTexturePack {
  const maxAniso = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  const cityBallast = createBallastCanvases('city');
  const snowBallast = createBallastCanvases('snow');
  const rainBallast = createBallastCanvases('rain');
  const jungleBallast = createBallastCanvases('jungle');

  const ballastMaps: Record<MapId, THREE.CanvasTexture> = {
    city: finalizeTexture(cityBallast.color, true, maxAniso, 1, 8),
    snow: finalizeTexture(snowBallast.color, true, maxAniso, 1, 8),
    rain: finalizeTexture(rainBallast.color, true, maxAniso, 1, 8),
    highway: finalizeTexture(createHighwayAsphaltCanvas(), true, maxAniso, 1, 6),
    jungle: finalizeTexture(jungleBallast.color, true, maxAniso, 1, 8),
  };
  const ballastBump = finalizeTexture(cityBallast.bump!, false, maxAniso, 1, 8);
  const platformMap = finalizeTexture(createPlatformCanvas(), true, maxAniso, 1, 10);
  const barrierStripeMap = finalizeTexture(createBarrierStripeCanvas(), true, maxAniso, 1, 1);
  const overheadSignMap = finalizeTexture(createOverheadSignCanvas(), true, maxAniso, 1, 1);
  const contactShadowMap = finalizeTexture(createContactShadowCanvas(), true, 1, 1, 1);
  contactShadowMap.wrapS = THREE.ClampToEdgeWrapping;
  contactShadowMap.wrapT = THREE.ClampToEdgeWrapping;

  const skyMaps: Record<MapId, THREE.CanvasTexture> = {} as Record<MapId, THREE.CanvasTexture>;
  for (const m of MAPS) {
    const t = finalizeTexture(createSkyCanvas(m.skyTopHex, m.skyMidHex, m.skyHorizonHex), true, 1, 1, 1);
    t.wrapS = THREE.ClampToEdgeWrapping;
    t.wrapT = THREE.ClampToEdgeWrapping;
    skyMaps[m.id] = t;
  }

  const buildingMaps = [
    finalizeTexture(createBuildingCanvas('#d8c6b2', '#bca78f', '#fde68a'), true, maxAniso, 1, 1),
    finalizeTexture(createBuildingCanvas('#b9c6d0', '#8fa1b0', '#fef08a'), true, maxAniso, 1, 1),
    finalizeTexture(createBuildingCanvas('#c98f79', '#a66f5b', '#ffedd5'), true, maxAniso, 1, 1),
    finalizeTexture(createBuildingCanvas('#6f8a98', '#526b78', '#bae6fd'), true, maxAniso, 1, 1),
  ];

  return {
    ballastMaps,
    ballastBump,
    platformMap,
    barrierStripeMap,
    overheadSignMap,
    contactShadowMap,
    skyMaps,
    buildingMaps,
    dispose: () => {
      Object.values(ballastMaps).forEach((t) => t.dispose());
      ballastBump.dispose();
      platformMap.dispose();
      barrierStripeMap.dispose();
      overheadSignMap.dispose();
      contactShadowMap.dispose();
      Object.values(skyMaps).forEach((t) => t.dispose());
      buildingMaps.forEach((t) => t.dispose());
    },
  };
}
