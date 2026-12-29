import * as THREE from 'three';

export interface StudioBowlTextures {
  kraftMap: THREE.CanvasTexture;
  kraftBump: THREE.CanvasTexture;
  kraftRoughness: THREE.CanvasTexture;
  paneerMap: THREE.CanvasTexture;
  paneerBump: THREE.CanvasTexture;
  tomatoCutMap: THREE.CanvasTexture;
  cucumberMap: THREE.CanvasTexture;
  riceBump: THREE.CanvasTexture;
  bandMap: THREE.CanvasTexture;
  dispose: () => void;
}

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  return [canvas, canvas.getContext('2d')!];
}

function seeded(seed: number): () => number {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

/**
 * Generates high-detail Canvas PBR textures modeled closely after the user's
 * studio exploded bowl photo: matte fibrous kraft bowl, golden-seared paneer crust,
 * halved cherry tomato seed cavities, fresh diced cucumber faces, and rice micro-grain.
 */
export function createStudioBowlTextures(): StudioBowlTextures {
  const rand = seeded(9021);

  /* 1. Matte Kraft Cardboard Albedo + Fibers */
  const [kc, kctx] = makeCanvas(512, 512);
  kctx.fillStyle = '#CFA97E';
  kctx.fillRect(0, 0, 512, 512);
  // Subtle natural gradient & micro-speckle
  for (let i = 0; i < 6500; i++) {
    const x = rand() * 512;
    const y = rand() * 512;
    const alpha = 0.05 + rand() * 0.11;
    kctx.fillStyle = rand() > 0.45 ? `rgba(112,78,44,${alpha})` : `rgba(248,236,216,${alpha})`;
    kctx.fillRect(x, y, 1 + rand() * 3.5, 1 + rand() * 1.4);
  }
  // Subtle vertical seam line like real rolled kraft cup
  kctx.fillStyle = 'rgba(122, 86, 52, 0.25)';
  kctx.fillRect(254, 0, 3, 512);
  const kraftMap = new THREE.CanvasTexture(kc);
  kraftMap.colorSpace = THREE.SRGBColorSpace;
  kraftMap.wrapS = kraftMap.wrapT = THREE.RepeatWrapping;

  const [kb, kbctx] = makeCanvas(512, 512);
  kbctx.fillStyle = '#808080';
  kbctx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 4200; i++) {
    const v = Math.round(98 + rand() * 72);
    kbctx.fillStyle = `rgb(${v},${v},${v})`;
    kbctx.fillRect(rand() * 512, rand() * 512, 2 + rand() * 2, 1);
  }
  const kraftBump = new THREE.CanvasTexture(kb);
  kraftBump.wrapS = kraftBump.wrapT = THREE.RepeatWrapping;

  const [kr, krctx] = makeCanvas(256, 256);
  krctx.fillStyle = '#DCDCDC';
  krctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 1600; i++) {
    const v = Math.round(205 + rand() * 42);
    krctx.fillStyle = `rgb(${v},${v},${v})`;
    krctx.fillRect(rand() * 256, rand() * 256, 3, 3);
  }
  const kraftRoughness = new THREE.CanvasTexture(kr);

  /* 2. Seared Golden Paneer Cube Texture (ivory core + realistic browned edges) */
  const [pc, pctx] = makeCanvas(256, 256);
  pctx.fillStyle = '#F7EED8';
  pctx.fillRect(0, 0, 256, 256);

  // Soft toasted golden-brown rim gradient around cube edges
  const rimGrad = pctx.createRadialGradient(128, 128, 42, 128, 128, 165);
  rimGrad.addColorStop(0, 'rgba(247, 238, 216, 0)');
  rimGrad.addColorStop(0.65, 'rgba(218, 162, 86, 0.28)');
  rimGrad.addColorStop(1, 'rgba(148, 82, 28, 0.65)');
  pctx.fillStyle = rimGrad;
  pctx.fillRect(0, 0, 256, 256);

  // Organic pan-seared golden crust blotches
  for (let i = 0; i < 240; i++) {
    const x = rand() * 256;
    const y = rand() * 256;
    const r = 4 + rand() * 14;
    const dark = rand() > 0.68;
    pctx.fillStyle = dark
      ? `rgba(118, 58, 18, ${0.14 + rand() * 0.22})`
      : `rgba(202, 132, 52, ${0.1 + rand() * 0.16})`;
    pctx.beginPath();
    pctx.arc(x, y, r, 0, Math.PI * 2);
    pctx.fill();
  }
  // Tiny delicate sesame/spice flecks
  for (let i = 0; i < 45; i++) {
    pctx.fillStyle = 'rgba(110, 52, 20, 0.45)';
    pctx.fillRect(rand() * 256, rand() * 256, 2.2, 2.2);
  }
  const paneerMap = new THREE.CanvasTexture(pc);
  paneerMap.colorSpace = THREE.SRGBColorSpace;

  const [pb, pbctx] = makeCanvas(256, 256);
  pbctx.fillStyle = '#808080';
  pbctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 1800; i++) {
    const v = Math.round(92 + rand() * 76);
    pbctx.fillStyle = `rgb(${v},${v},${v})`;
    pbctx.fillRect(rand() * 256, rand() * 256, 3, 3);
  }
  const paneerBump = new THREE.CanvasTexture(pb);

  /* 3. Halved Cherry Tomato Cross-Section (vivid skin, gel cavities & teardrop seeds) */
  const [tc, tctx] = makeCanvas(256, 256);
  tctx.fillStyle = '#C92C1E';
  tctx.fillRect(0, 0, 256, 256);
  // Outer thick red flesh rim
  tctx.fillStyle = '#DC3B2A';
  tctx.beginPath();
  tctx.arc(128, 128, 118, 0, Math.PI * 2);
  tctx.fill();
  // Inner darker juicy gel pockets (two halves)
  for (const offset of [-38, 38]) {
    tctx.fillStyle = '#9C1F14';
    tctx.beginPath();
    tctx.ellipse(128 + offset, 128, 36, 66, 0, 0, Math.PI * 2);
    tctx.fill();
    // Soft glossy inner highlight
    tctx.fillStyle = 'rgba(255, 165, 130, 0.25)';
    tctx.beginPath();
    tctx.ellipse(128 + offset - 8, 112, 12, 32, 0.2, 0, Math.PI * 2);
    tctx.fill();
  }
  // Pale center septum
  tctx.fillStyle = '#E85A43';
  tctx.fillRect(114, 42, 28, 172);
  // Teardrop pale-yellow tomato seeds inside cavities
  tctx.fillStyle = '#F2D28B';
  const seedCoords = [
    [82, 92], [76, 120], [88, 150], [96, 166],
    [174, 92], [180, 120], [168, 150], [160, 166],
  ];
  for (const [sx, sy] of seedCoords) {
    tctx.beginPath();
    tctx.ellipse(sx, sy, 6, 10, sx < 128 ? -0.3 : 0.3, 0, Math.PI * 2);
    tctx.fill();
  }
  const tomatoCutMap = new THREE.CanvasTexture(tc);
  tomatoCutMap.colorSpace = THREE.SRGBColorSpace;

  /* 4. Fresh Diced Cucumber Texture (pale translucent flesh + crisp dark rind edge) */
  const [cc, cctx] = makeCanvas(256, 256);
  cctx.fillStyle = '#D7E3C4';
  cctx.fillRect(0, 0, 256, 256);
  const cucGrad = cctx.createLinearGradient(0, 0, 256, 256);
  cucGrad.addColorStop(0, '#E6EED6');
  cucGrad.addColorStop(0.75, '#C6D6AD');
  cucGrad.addColorStop(1, '#98B27A');
  cctx.fillStyle = cucGrad;
  cctx.fillRect(0, 0, 256, 256);
  // Crisp cucumber dark peel edge along one side
  cctx.fillStyle = '#4B6937';
  cctx.fillRect(0, 0, 256, 26);
  cctx.fillStyle = 'rgba(255,255,255,0.28)';
  for (let i = 0; i < 16; i++) {
    cctx.beginPath();
    cctx.arc(40 + rand() * 176, 70 + rand() * 150, 6 + rand() * 10, 0, Math.PI * 2);
    cctx.fill();
  }
  const cucumberMap = new THREE.CanvasTexture(cc);
  cucumberMap.colorSpace = THREE.SRGBColorSpace;

  /* 5. Fluffy Brown Rice / Grain Bump */
  const [rb, rbctx] = makeCanvas(256, 256);
  rbctx.fillStyle = '#707070';
  rbctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 650; i++) {
    const x = rand() * 256;
    const y = rand() * 256;
    rbctx.save();
    rbctx.translate(x, y);
    rbctx.rotate(rand() * Math.PI);
    const v = Math.round(145 + rand() * 90);
    rbctx.fillStyle = `rgb(${v},${v},${v})`;
    rbctx.beginPath();
    rbctx.ellipse(0, 0, 7, 3, 0, 0, Math.PI * 2);
    rbctx.fill();
    rbctx.restore();
  }
  const riceBump = new THREE.CanvasTexture(rb);
  riceBump.wrapS = riceBump.wrapT = THREE.RepeatWrapping;

  /* 6. Minimal Subtle Embossed FitBox Belly Band */
  const [bc, bctx] = makeCanvas(1024, 160);
  bctx.fillStyle = '#C85A32';
  bctx.fillRect(0, 0, 1024, 160);
  bctx.fillStyle = 'rgba(212, 163, 89, 0.9)';
  bctx.fillRect(0, 10, 1024, 5);
  bctx.fillRect(0, 145, 1024, 5);
  bctx.textAlign = 'center';
  bctx.textBaseline = 'middle';
  for (const cx of [256, 768]) {
    bctx.fillStyle = 'rgba(250, 247, 240, 0.95)';
    bctx.font = '800 54px "Plus Jakarta Sans", system-ui, sans-serif';
    bctx.fillText('FITBOX', cx, 70);
    bctx.fillStyle = 'rgba(229, 198, 144, 0.92)';
    bctx.font = '700 16px "DM Sans", system-ui, sans-serif';
    bctx.fillText('PUNE KA HEALTHY SCENE  •  100% PURE VEG', cx, 114);
  }
  const bandMap = new THREE.CanvasTexture(bc);
  bandMap.colorSpace = THREE.SRGBColorSpace;
  bandMap.wrapS = THREE.RepeatWrapping;
  bandMap.anisotropy = 4;

  return {
    kraftMap,
    kraftBump,
    kraftRoughness,
    paneerMap,
    paneerBump,
    tomatoCutMap,
    cucumberMap,
    riceBump,
    bandMap,
    dispose: () => {
      kraftMap.dispose();
      kraftBump.dispose();
      kraftRoughness.dispose();
      paneerMap.dispose();
      paneerBump.dispose();
      tomatoCutMap.dispose();
      cucumberMap.dispose();
      riceBump.dispose();
      bandMap.dispose();
    },
  };
}
