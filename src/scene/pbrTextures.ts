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
  // Additional textures for Tue–Sat distinct 3D bowls
  bananaMap: THREE.CanvasTexture;
  strawberryCutMap: THREE.CanvasTexture;
  kiwiMap: THREE.CanvasTexture;
  chiaPuddingMap: THREE.CanvasTexture;
  cocoaOatsMap: THREE.CanvasTexture;
  quinoaMap: THREE.CanvasTexture;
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
 * Generates crisp procedural Canvas PBR textures for all 6 distinct FitBox Pune
 * weekly bowls (Mon–Sat) modeled directly after the user's exploded menu poster.
 */
export function createStudioBowlTextures(): StudioBowlTextures {
  const rand = seeded(9021);

  /* 1. Matte Kraft Cardboard Albedo + Fibers */
  const [kc, kctx] = makeCanvas(512, 512);
  kctx.fillStyle = '#CFA97E';
  kctx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 6500; i++) {
    const x = rand() * 512;
    const y = rand() * 512;
    const alpha = 0.05 + rand() * 0.11;
    kctx.fillStyle = rand() > 0.45 ? `rgba(112,78,44,${alpha})` : `rgba(248,236,216,${alpha})`;
    kctx.fillRect(x, y, 1 + rand() * 3.5, 1 + rand() * 1.4);
  }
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

  /* 2. Seared Golden Paneer Cube Texture */
  const [pc, pctx] = makeCanvas(256, 256);
  pctx.fillStyle = '#F7EED8';
  pctx.fillRect(0, 0, 256, 256);
  const rimGrad = pctx.createRadialGradient(128, 128, 42, 128, 128, 165);
  rimGrad.addColorStop(0, 'rgba(247, 238, 216, 0)');
  rimGrad.addColorStop(0.65, 'rgba(218, 162, 86, 0.28)');
  rimGrad.addColorStop(1, 'rgba(148, 82, 28, 0.65)');
  pctx.fillStyle = rimGrad;
  pctx.fillRect(0, 0, 256, 256);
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

  /* 3. Halved Cherry Tomato Cross-Section */
  const [tc, tctx] = makeCanvas(256, 256);
  tctx.fillStyle = '#C92C1E';
  tctx.fillRect(0, 0, 256, 256);
  tctx.fillStyle = '#DC3B2A';
  tctx.beginPath();
  tctx.arc(128, 128, 118, 0, Math.PI * 2);
  tctx.fill();
  for (const offset of [-38, 38]) {
    tctx.fillStyle = '#9C1F14';
    tctx.beginPath();
    tctx.ellipse(128 + offset, 128, 36, 66, 0, 0, Math.PI * 2);
    tctx.fill();
  }
  tctx.fillStyle = '#E85A43';
  tctx.fillRect(114, 42, 28, 172);
  tctx.fillStyle = '#F2D28B';
  for (const [sx, sy] of [
    [82, 92], [76, 120], [88, 150], [96, 166],
    [174, 92], [180, 120], [168, 150], [160, 166],
  ]) {
    tctx.beginPath();
    tctx.ellipse(sx, sy, 6, 10, sx < 128 ? -0.3 : 0.3, 0, Math.PI * 2);
    tctx.fill();
  }
  const tomatoCutMap = new THREE.CanvasTexture(tc);
  tomatoCutMap.colorSpace = THREE.SRGBColorSpace;

  /* 4. Fresh Diced Cucumber Texture */
  const [cc, cctx] = makeCanvas(256, 256);
  const cucGrad = cctx.createLinearGradient(0, 0, 256, 256);
  cucGrad.addColorStop(0, '#E6EED6');
  cucGrad.addColorStop(0.75, '#C6D6AD');
  cucGrad.addColorStop(1, '#98B27A');
  cctx.fillStyle = cucGrad;
  cctx.fillRect(0, 0, 256, 256);
  cctx.fillStyle = '#4B6937';
  cctx.fillRect(0, 0, 256, 26);
  const cucumberMap = new THREE.CanvasTexture(cc);
  cucumberMap.colorSpace = THREE.SRGBColorSpace;

  /* 5. Fluffy Rice Bump */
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

  /* 6. Embossed FitBox Belly Band */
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

  /* 7. Ripe Banana Slice Texture */
  const [bnc, bnctx] = makeCanvas(256, 256);
  const bGrad = bnctx.createRadialGradient(128, 128, 16, 128, 128, 128);
  bGrad.addColorStop(0, '#E8DCBC');
  bGrad.addColorStop(0.58, '#F6ECCF');
  bGrad.addColorStop(0.92, '#EBD9B2');
  bGrad.addColorStop(1, '#D3BC8C');
  bnctx.fillStyle = bGrad;
  bnctx.fillRect(0, 0, 256, 256);
  // Characteristic tiny Y-shaped banana core & seed flecks
  bnctx.strokeStyle = 'rgba(165, 130, 82, 0.35)';
  bnctx.lineWidth = 4;
  for (let i = 0; i < 3; i++) {
    const a = (i * Math.PI * 2) / 3 + 0.3;
    bnctx.beginPath();
    bnctx.moveTo(128, 128);
    bnctx.lineTo(128 + Math.cos(a) * 32, 128 + Math.sin(a) * 32);
    bnctx.stroke();
  }
  for (let i = 0; i < 24; i++) {
    const a = rand() * Math.PI * 2;
    const r = 16 + rand() * 34;
    bnctx.fillStyle = 'rgba(110, 74, 42, 0.45)';
    bnctx.beginPath();
    bnctx.arc(128 + Math.cos(a) * r, 128 + Math.sin(a) * r, 2.2, 0, Math.PI * 2);
    bnctx.fill();
  }
  const bananaMap = new THREE.CanvasTexture(bnc);
  bananaMap.colorSpace = THREE.SRGBColorSpace;

  /* 8. Strawberry Cut Cross-Section */
  const [sc, sctx] = makeCanvas(256, 256);
  sctx.fillStyle = '#C62127';
  sctx.fillRect(0, 0, 256, 256);
  const sGrad = sctx.createRadialGradient(128, 128, 12, 128, 128, 120);
  sGrad.addColorStop(0, '#FCE3DC');
  sGrad.addColorStop(0.28, '#F29A94');
  sGrad.addColorStop(0.68, '#DC3438');
  sGrad.addColorStop(1, '#AE1920');
  sctx.fillStyle = sGrad;
  sctx.beginPath();
  sctx.arc(128, 128, 120, 0, Math.PI * 2);
  sctx.fill();
  sctx.strokeStyle = 'rgba(255, 224, 212, 0.55)';
  sctx.lineWidth = 3;
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    sctx.beginPath();
    sctx.moveTo(128 + Math.cos(a) * 18, 128 + Math.sin(a) * 18);
    sctx.lineTo(128 + Math.cos(a) * 86, 128 + Math.sin(a) * 86);
    sctx.stroke();
  }
  const strawberryCutMap = new THREE.CanvasTexture(sc);
  strawberryCutMap.colorSpace = THREE.SRGBColorSpace;

  /* 9. Kiwi Slice Cross-Section */
  const [kwc, kwctx] = makeCanvas(256, 256);
  kwctx.fillStyle = '#6E4C2E';
  kwctx.fillRect(0, 0, 256, 256);
  const kwGrad = kwctx.createRadialGradient(128, 128, 18, 128, 128, 122);
  kwGrad.addColorStop(0, '#E9F2C6');
  kwGrad.addColorStop(0.25, '#DCE9B2');
  kwGrad.addColorStop(0.45, '#8CB844');
  kwGrad.addColorStop(0.92, '#6A9730');
  kwGrad.addColorStop(1, '#714E2F');
  kwctx.fillStyle = kwGrad;
  kwctx.beginPath();
  kwctx.arc(128, 128, 122, 0, Math.PI * 2);
  kwctx.fill();
  // Radiating pale fibers
  kwctx.strokeStyle = 'rgba(232, 245, 192, 0.45)';
  kwctx.lineWidth = 2;
  for (let i = 0; i < 28; i++) {
    const a = (i / 28) * Math.PI * 2;
    kwctx.beginPath();
    kwctx.moveTo(128 + Math.cos(a) * 26, 128 + Math.sin(a) * 26);
    kwctx.lineTo(128 + Math.cos(a) * 102, 128 + Math.sin(a) * 102);
    kwctx.stroke();
  }
  // Ring of tiny black kiwi seeds
  kwctx.fillStyle = '#1E1A16';
  for (let i = 0; i < 28; i++) {
    const a = (i / 28) * Math.PI * 2 + (rand() - 0.5) * 0.08;
    const r = 56 + (i % 2) * 10;
    kwctx.beginPath();
    kwctx.ellipse(
      128 + Math.cos(a) * r,
      128 + Math.sin(a) * r,
      3.8,
      2.2,
      a,
      0,
      Math.PI * 2
    );
    kwctx.fill();
  }
  const kiwiMap = new THREE.CanvasTexture(kwc);
  kiwiMap.colorSpace = THREE.SRGBColorSpace;

  /* 10. Creamy Chia Seed Pudding Texture */
  const [chc, chctx] = makeCanvas(256, 256);
  chctx.fillStyle = '#EAE6DF';
  chctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 1900; i++) {
    const x = rand() * 256;
    const y = rand() * 256;
    // Translucent soaked halo
    chctx.fillStyle = 'rgba(205, 198, 188, 0.55)';
    chctx.beginPath();
    chctx.arc(x, y, 3.8, 0, Math.PI * 2);
    chctx.fill();
    // Dark chia seed core
    chctx.fillStyle = rand() > 0.35 ? '#34302C' : '#6D6760';
    chctx.beginPath();
    chctx.ellipse(x, y, 2.2, 1.4, rand() * Math.PI, 0, Math.PI * 2);
    chctx.fill();
  }
  const chiaPuddingMap = new THREE.CanvasTexture(chc);
  chiaPuddingMap.colorSpace = THREE.SRGBColorSpace;
  chiaPuddingMap.wrapS = chiaPuddingMap.wrapT = THREE.RepeatWrapping;

  /* 11. Rich Dark-Cocoa Rolled Oats Texture */
  const [oc, octx] = makeCanvas(256, 256);
  octx.fillStyle = '#4B2F20';
  octx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 900; i++) {
    const x = rand() * 256;
    const y = rand() * 256;
    octx.save();
    octx.translate(x, y);
    octx.rotate(rand() * Math.PI);
    const bright = rand();
    octx.fillStyle =
      bright > 0.72 ? '#8A6043' : bright > 0.38 ? '#65402B' : '#2E1A11';
    octx.beginPath();
    octx.ellipse(0, 0, 6 + rand() * 6, 3 + rand() * 3, 0, 0, Math.PI * 2);
    octx.fill();
    octx.restore();
  }
  const cocoaOatsMap = new THREE.CanvasTexture(oc);
  cocoaOatsMap.colorSpace = THREE.SRGBColorSpace;
  cocoaOatsMap.wrapS = cocoaOatsMap.wrapT = THREE.RepeatWrapping;

  /* 12. Tri-Color Fluffy Quinoa Texture */
  const [qc, qctx] = makeCanvas(256, 256);
  qctx.fillStyle = '#D9C39F';
  qctx.fillRect(0, 0, 256, 256);
  const qTones = ['#EFE3C7', '#C9AD82', '#7E3C2B', '#A98A62'];
  for (let i = 0; i < 1500; i++) {
    const x = rand() * 256;
    const y = rand() * 256;
    qctx.fillStyle = qTones[Math.floor(rand() * qTones.length)];
    qctx.beginPath();
    qctx.arc(x, y, 2.5 + rand() * 2.2, 0, Math.PI * 2);
    qctx.fill();
  }
  const quinoaMap = new THREE.CanvasTexture(qc);
  quinoaMap.colorSpace = THREE.SRGBColorSpace;
  quinoaMap.wrapS = quinoaMap.wrapT = THREE.RepeatWrapping;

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
    bananaMap,
    strawberryCutMap,
    kiwiMap,
    chiaPuddingMap,
    cocoaOatsMap,
    quinoaMap,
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
      bananaMap.dispose();
      strawberryCutMap.dispose();
      kiwiMap.dispose();
      chiaPuddingMap.dispose();
      cocoaOatsMap.dispose();
      quinoaMap.dispose();
    },
  };
}
