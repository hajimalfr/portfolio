/* ==========================================================================
   js/warehouse-3d.js — "Warehouse Home" 3D Temps Réel (WebGL + CSS3DRenderer)
   - Loft béton brut 2 niveaux 100 % cohérent (PBR 1K Poly Haven + HDRI).
   - 6 objets physiques 3D recevant directement le contenu interactif (CSS3DObject) :
       · HALL 00  : Entrée grande nef (Liquid Ink)
       · TABLE 01 : Feuille A2 centrée sur la table bois (Parcours)
       · MUR 02   : Panneau métallique boulonné mur béton Est (Terrain)
       · POSTE 03 : Écran d'ordinateur 42" sur bureau mezzanine (Manifeste CAO)
       · SALON 04 : Chevalet acier près des canapés velours #2F00FF (Tsunami)
       · CADRE 05 : Grand tableau mural galerie Nord (Carrousel Voyages)
       · CARTE 06 : Carte de visite coton sur console passerelle Nord (Contact)
   - Occlusion géométrique stricte (zéro traversée plafond/mur), paliers de lecture
     généreux + centrage magnétique doux au repos (zéro blocage de molette),
     et interactivité complète des boutons, liens, carrousel, CAO et formulaire.
   ========================================================================== */

import * as THREE from './vendor/three/three.module.min.js';
import { RoomEnvironment } from './vendor/three/RoomEnvironment.js';
import { RGBELoader } from './vendor/three/RGBELoader.js';
import { CSS3DRenderer, CSS3DObject } from './vendor/three/CSS3DRenderer.js';

const SPATIAL_BREAKPOINT = 768;
const MAX_T = 136;
// Échelle CSS3D adaptative : 190 desktop / 100 portrait -> obj.scale toujours < 0.93 (zéro flou GPU)
const CSS_SCALE_DESKTOP = 190;
const CSS_SCALE_PORTRAIT = 100;

// 7 stations équilibrées : défilement fluide continu, zéros blocages
const ROOMS = [
  {
    index: 0,
    id: 'station-0',
    code: 'HALL 00',
    axis: 'Z',
    labelFr: 'hall',
    labelEn: 'hall',
    titleFr: 'Hall sous verrière',
    titleEn: 'Skylight Hall',
    descFr: 'Entrée de la nef · Liquid Ink & vue sur la table',
    descEn: 'Nave entrance · Liquid Ink & view of the loft',
    tStart: 0,
    tEnd: 8,
    tSnap: 0
  },
  {
    index: 1,
    id: 'station-5',
    code: 'TABLE 01',
    axis: 'Z',
    labelFr: 'parcours',
    labelEn: 'path',
    titleFr: 'Parcours — Sur la table',
    titleEn: 'Path — On the Table',
    descFr: 'Feuille centrée sur le plateau bois de la grande nef',
    descEn: 'Architectural sheet centered on the timber table',
    tStart: 16,
    tEnd: 26,
    tSnap: 21
  },
  {
    index: 2,
    id: 'station-cert',
    code: 'MUR 02',
    axis: 'X',
    labelFr: 'terrain',
    labelEn: 'field',
    titleFr: 'Certifications — Panneau métal',
    titleEn: 'Certifications — Metal Board',
    descFr: 'Panneau acier brossé boulonné sur mur béton & appliques ambre',
    descEn: 'Bolted brushed-steel board mounted on warm concrete wall',
    tStart: 34,
    tEnd: 44,
    tSnap: 39
  },
  {
    index: 3,
    id: 'station-4',
    code: 'POSTE 03',
    axis: 'Y',
    labelFr: 'manifeste',
    labelEn: 'manifesto',
    titleFr: 'Manifeste — Sur l’ordinateur',
    titleEn: 'Manifesto — On the Monitor',
    descFr: 'Écran du poste de travail sur le bureau en mezzanine',
    descEn: 'Live CAD workstation monitor on the mezzanine desk',
    tStart: 52,
    tEnd: 76,
    tSnap: 53
  },
  {
    index: 4,
    id: 'station-3',
    code: 'SALON 04',
    axis: 'XYZ',
    labelFr: 'tsunami',
    labelEn: 'tsunami',
    titleFr: 'Tsunami — Chevalet Salon',
    titleEn: 'Tsunami — Lounge Easel',
    descFr: 'Panneau acier sur l’estrade près des canapés velours #2F00FF',
    descEn: 'Steel gallery display beside the #2F00FF velvet sofas',
    tStart: 84,
    tEnd: 94,
    tSnap: 89
  },
  {
    index: 5,
    id: 'station-2',
    code: 'CADRE 05',
    axis: 'XZ',
    labelFr: 'voyages',
    labelEn: 'travels',
    titleFr: 'Voyages — Sur le tableau',
    titleEn: 'Travels — In the Painting',
    descFr: 'Carrousel 8 escales intégré dans le grand tableau mural Nord',
    descEn: '8-stop carousel mounted inside the North wall painting',
    tStart: 102,
    tEnd: 122,
    tSnap: 102
  },
  {
    index: 6,
    id: 'station-6',
    code: 'CARTE 06',
    axis: 'YZ',
    labelFr: 'contact',
    labelEn: 'contact',
    titleFr: 'Contact — Carte sur bureau',
    titleEn: 'Contact — Desk Card',
    descFr: 'Carte de visite coton posée sur la console passerelle Nord',
    descEn: 'Letterpress card resting on the North bridge console',
    tStart: 128,
    tEnd: 136,
    tSnap: 132
  }
];

// Emplacements 3D RÉELS (en mètres) des 6 surfaces CSS3D + résolutions Desktop (cssW/H) et Portrait Mobile (pW/H)
// Même ratio H/W exact => ajustement millimétré sur chaque objet 3D sur PC comme sur téléphone !
const SURFACE_SPECS = [
  {
    index: 1,
    id: 'station-5',
    kind: 'sheet',
    cssW: 1080,
    cssH: 640,
    pW: 510,
    pH: 302,
    worldW: 1.54,
    pos: [-0.35, 0.878, -5.75],
    rot: [-Math.PI / 2 + 0.045, 0.0, 0],
    order: 'YXZ',
    allowOverview: true,
    isVisible: (t, cam) => t <= 30.5 && cam.y < 4.2 && cam.x < 3.4
  },
  {
    index: 2,
    id: 'station-cert',
    kind: 'board',
    cssW: 1120,
    cssH: 680,
    pW: 590,
    pH: 358,
    worldW: 3.48,
    pos: [13.86, 2.15, -11.9],
    rot: [0, -Math.PI / 2, 0],
    order: 'YXZ',
    allowOverview: false,
    isVisible: (t, cam) => t >= 30.0 && t <= 48.5 && cam.y < 3.75 && cam.x > 2.0
  },
  {
    index: 3,
    id: 'station-4',
    kind: 'monitor',
    cssW: 1120,
    cssH: 700,
    pW: 520,
    pH: 325,
    worldW: 1.74,
    pos: [9.71, 5.96, -15.5],
    rot: [0, -Math.PI / 2, 0],
    order: 'YXZ',
    allowOverview: false,
    isVisible: (t, cam) => t >= 49.0 && t <= 80.0 && cam.y > 4.45
  },
  {
    index: 4,
    id: 'station-3',
    kind: 'easel',
    cssW: 1060,
    cssH: 590,
    pW: 500,
    pH: 278,
    worldW: 2.56,
    pos: [-10.072, 1.98, -19.758],
    rot: [0, 0.58, 0],
    order: 'YXZ',
    allowOverview: true,
    isVisible: (t, cam) => t >= 80.5 && t <= 98.5 && cam.y < 3.95
  },
  {
    index: 5,
    id: 'station-2',
    kind: 'frame',
    cssW: 1120,
    cssH: 660,
    pW: 520,
    pH: 306,
    worldW: 4.82,
    pos: [0.0, 2.22, -33.83],
    rot: [0, 0, 0],
    order: 'YXZ',
    allowOverview: true,
    isVisible: (t, cam) => (t <= 12.0 || (t >= 98.0 && t <= 125.0)) && cam.y < 3.90
  },
  {
    index: 6,
    id: 'station-6',
    kind: 'card',
    cssW: 980,
    cssH: 590,
    pW: 500,
    pH: 301,
    worldW: 1.54,
    pos: [0.0, 5.66, -26.39],
    rot: [-0.34, Math.PI, 0],
    order: 'YXZ',
    allowOverview: false,
    isVisible: (t, cam) => t >= 125.5 && cam.y > 4.65
  }
];

// Trajectoire caméra 3D avec paliers centrés + recul portrait calibré pour remplir ~96 % de l'écran mobile
const CAM_KEYFRAMES = [
  // HALL 00
  { t: 0,   pos: [ 0.0,  2.45,  5.6],   look: [ 0.0,  2.25, -10.5], dwell: true, pMul: 1.0 },
  { t: 8,   pos: [-0.15, 2.40,  2.4],   look: [-0.35, 1.65,  -8.0], dwell: true, pMul: 1.0 },
  // Approche vers la table bois
  { t: 12,  pos: [-0.35, 2.45, -3.20],  look: [-0.35, 0.90,  -5.75], pMul: 1.26 },
  // TABLE 01 (Parcours) — Plongée douce centrée sur la feuille
  { t: 16,  pos: [-0.35, 2.34, -5.36],  look: [-0.35, 0.86,  -5.75], dwell: true, pMul: 1.62 },
  { t: 26,  pos: [-0.35, 2.30, -5.40],  look: [-0.35, 0.86,  -5.75], dwell: true, pMul: 1.62 },
  // Transition X propre entre poteaux vers l'alcôve Est
  { t: 30,  pos: [ 4.2,  2.15, -9.8],   look: [12.5,  2.15, -11.6], pMul: 1.24 },
  // MUR 02 (Terrain) — Face au panneau métallique brossé boulonné mur béton Est
  { t: 34,  pos: [ 9.75, 2.15, -11.88], look: [13.86, 2.15, -11.90], dwell: true, pMul: 1.44 },
  { t: 44,  pos: [ 9.80, 2.15, -11.92], look: [13.86, 2.15, -11.90], dwell: true, pMul: 1.44 },
  // Transition Y — Retrait dans la nef puis montée fluide sur la mezzanine (Y=4.4)
  { t: 47,  pos: [ 3.6,  3.50, -9.2],   look: [ 8.8,  5.30, -14.8], pMul: 1.12 },
  { t: 50,  pos: [ 6.2,  5.55, -12.6],  look: [ 9.72, 5.92, -15.50], pMul: 1.22 },
  // POSTE 03 (Manifeste CAO) — Face au moniteur 42" sur le bureau mezzanine
  { t: 52,  pos: [ 7.90, 5.95, -15.46], look: [ 9.72, 5.92, -15.50], dwell: true, pMul: 1.56 },
  { t: 64,  pos: [ 7.96, 5.94, -15.50], look: [ 9.72, 5.92, -15.50], dwell: true, pMul: 1.56 },
  { t: 76,  pos: [ 7.90, 5.94, -15.54], look: [ 9.72, 5.92, -15.50], dwell: true, pMul: 1.56 },
  // Transition XYZ — Plongée diagonale vers le salon Ouest
  { t: 80,  pos: [ 0.5,  3.75, -16.2],  look: [-9.2,  1.90, -19.6], pMul: 1.10 },
  // SALON 04 (Tsunami) — Face au chevalet acier près des canapés velours #2F00FF
  { t: 84,  pos: [-8.38, 1.98, -17.10], look: [-10.08, 1.96, -19.76], dwell: true, pMul: 1.38 },
  { t: 94,  pos: [-8.42, 1.98, -17.16], look: [-10.08, 1.96, -19.76], dwell: true, pMul: 1.38 },
  // Transition XZ vers le grand tableau Voyages galerie Nord
  { t: 98,  pos: [-4.2,  2.16, -24.6],  look: [-1.2,  2.16, -33.6], pMul: 1.12 },
  // CADRE 05 (Voyages) — Arc XZ devant le grand tableau mural
  { t: 102, pos: [-0.95, 2.15, -28.45], look: [ 0.0,  2.16, -33.83], dwell: true, pMul: 1.48 },
  { t: 112, pos: [ 0.0,  2.15, -28.60], look: [ 0.0,  2.16, -33.83], dwell: true, pMul: 1.48 },
  { t: 122, pos: [ 0.95, 2.15, -28.45], look: [ 0.0,  2.16, -33.83], dwell: true, pMul: 1.48 },
  // Transition YZ — Montée sur la passerelle Nord
  { t: 125, pos: [ 1.4,  5.35, -23.0],  look: [ 0.0,  5.20, -26.35], pMul: 1.12 },
  // CARTE 06 (Contact & CV) — Carte sur la console noyer + panorama du loft
  { t: 128, pos: [ 0.0,  6.24, -27.98], look: [ 0.0,  5.62, -26.35], dwell: true, pMul: 1.44 },
  { t: 136, pos: [ 0.0,  6.20, -28.06], look: [ 0.0,  5.58, -26.35], dwell: true, pMul: 1.44 }
];

const PARCOURS_KEYFRAMES = [
  { t: 0,   pos: [-0.35, 2.55, -2.2],  look: [-0.35, 0.90,  -5.8] },
  { t: 35,  pos: [ 1.8,  2.45, -6.2],  look: [ 5.2,  3.20, -12.0] },
  { t: 70,  pos: [ 6.6,  5.85, -12.6], look: [ 9.5,  5.40, -16.0] },
  { t: 100, pos: [ 0.0,  6.10, -27.2], look: [ 0.0,  2.80,  -7.0] }
];

const OVERVIEW_CAM = {
  pos: new THREE.Vector3(-9.6, 7.25, 5.4),
  look: new THREE.Vector3(2.2, 2.35, -15.2)
};

function damp(cur, target, lambda, dt) {
  return cur + (target - cur) * (1 - Math.exp(-lambda * dt));
}
function clamp(v, min, max) {
  return v < min ? min : v > max ? max : v;
}
function smoothstep(e0, e1, x) {
  const t = clamp((x - e0) / (e1 - e0), 0, 1);
  return t * t * (3 - 2 * t);
}
function lerp(a, b, t) {
  return a + (b - a) * t;
}

function sampleKeyframes(frames, t, outPos, outLook, portraitStrength = 0) {
  const n = frames.length;
  let mul = 1.0;

  if (t <= frames[0].t) {
    outPos.set(...frames[0].pos);
    outLook.set(...frames[0].look);
    mul = lerp(1.0, frames[0].pMul || 1.0, portraitStrength);
  } else if (t >= frames[n - 1].t) {
    outPos.set(...frames[n - 1].pos);
    outLook.set(...frames[n - 1].look);
    mul = lerp(1.0, frames[n - 1].pMul || 1.0, portraitStrength);
  } else {
    let i = 0;
    while (i < n - 2 && t > frames[i + 1].t) i++;
    const k0 = frames[Math.max(0, i - 1)];
    const k1 = frames[i];
    const k2 = frames[i + 1];
    const k3 = frames[Math.min(n - 1, i + 2)];
    const u = clamp((t - k1.t) / Math.max(0.0001, k2.t - k1.t), 0, 1);
    const s = smoothstep(0, 1, u);
    mul = lerp(1.0, lerp(k1.pMul || 1.0, k2.pMul || 1.0, s), portraitStrength);

    if (k1.dwell && k2.dwell) {
      outPos.set(lerp(k1.pos[0], k2.pos[0], s), lerp(k1.pos[1], k2.pos[1], s), lerp(k1.pos[2], k2.pos[2], s));
      outLook.set(lerp(k1.look[0], k2.look[0], s), lerp(k1.look[1], k2.look[1], s), lerp(k1.look[2], k2.look[2], s));
    } else {
      const u2 = u * u, u3 = u2 * u;
      const p0Pos = k1.dwell ? k1.pos : k0.pos;
      const p3Pos = k2.dwell ? k2.pos : k3.pos;
      const p0Look = k1.dwell ? k1.look : k0.look;
      const p3Look = k2.dwell ? k2.look : k3.look;
      const catmull = (p0, p1, p2, p3) =>
        0.5 * ((2 * p1) + (-p0 + p2) * u + (2 * p0 - 5 * p1 + 4 * p2 - p3) * u2 + (-p0 + 3 * p1 - 3 * p2 + p3) * u3);

      outPos.set(
        lerp(catmull(p0Pos[0], k1.pos[0], k2.pos[0], p3Pos[0]), lerp(k1.pos[0], k2.pos[0], s), 0.45),
        lerp(catmull(p0Pos[1], k1.pos[1], k2.pos[1], p3Pos[1]), lerp(k1.pos[1], k2.pos[1], s), 0.45),
        lerp(catmull(p0Pos[2], k1.pos[2], k2.pos[2], p3Pos[2]), lerp(k1.pos[2], k2.pos[2], s), 0.45)
      );
      outLook.set(
        lerp(catmull(p0Look[0], k1.look[0], k2.look[0], p3Look[0]), lerp(k1.look[0], k2.look[0], s), 0.45),
        lerp(catmull(p0Look[1], k1.look[1], k2.look[1], p3Look[1]), lerp(k1.look[1], k2.look[1], s), 0.45),
        lerp(catmull(p0Look[2], k1.look[2], k2.look[2], p3Look[2]), lerp(k1.look[2], k2.look[2], s), 0.45)
      );
    }
  }

  // Recul caméra le long de l'axe de visée en mode portrait pour cadrer 100 % de l'objet 3D sans rognage
  if (mul > 1.001) {
    outPos.x = outLook.x + (outPos.x - outLook.x) * mul;
    outPos.y = outLook.y + (outPos.y - outLook.y) * mul;
    outPos.z = outLook.z + (outPos.z - outLook.z) * mul;
  }
}

function createMetricBoxGeo(w, h, d, tileSize = 3.2) {
  const geo = new THREE.BoxGeometry(w, h, d);
  const pos = geo.attributes.position, norm = geo.attributes.normal, uv = geo.attributes.uv;
  for (let i = 0; i < pos.count; i++) {
    const nx = Math.abs(norm.getX(i)), ny = Math.abs(norm.getY(i));
    const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
    if (nx > 0.5) uv.setXY(i, (z + d * 0.5) / tileSize, (y + h * 0.5) / tileSize);
    else if (ny > 0.5) uv.setXY(i, (x + w * 0.5) / tileSize, (z + d * 0.5) / tileSize);
    else uv.setXY(i, (x + w * 0.5) / tileSize, (y + h * 0.5) / tileSize);
  }
  uv.needsUpdate = true;
  return geo;
}

// ============================================================================
// TEXTURES PROCÉDURALES BOTANIQUES & ARCHITECTURALES
// ============================================================================
function createBotanicalBranchTexture() {
  const c = document.createElement('canvas'); c.width = 512; c.height = 512;
  const ctx = c.getContext('2d'); ctx.clearRect(0, 0, 512, 512);
  ctx.strokeStyle = '#3a2d21'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(256, 488); ctx.quadraticCurveTo(252, 300, 260, 74); ctx.stroke();
  ctx.lineWidth = 3;
  [[255,400,130,310],[255,380,385,295],[256,290,110,185],[257,265,405,175],[258,175,165,92],[259,160,355,88]]
    .forEach(([x0,y0,x1,y1]) => { ctx.beginPath(); ctx.moveTo(x0,y0); ctx.quadraticCurveTo((x0+x1)*0.5,y0-20,x1,y1); ctx.stroke(); });

  function drawLeaf(cx, cy, ang, len, wid, tone) {
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(ang);
    const grad = ctx.createLinearGradient(0, 0, len, 0);
    if (tone === 0) { grad.addColorStop(0,'#1c331e'); grad.addColorStop(0.6,'#2d4d2c'); grad.addColorStop(1,'#3d6338'); }
    else if (tone === 1) { grad.addColorStop(0,'#243c23'); grad.addColorStop(0.55,'#375832'); grad.addColorStop(1,'#4c6d40'); }
    else { grad.addColorStop(0,'#2b3d24'); grad.addColorStop(0.6,'#485b35'); grad.addColorStop(1,'#687447'); }
    ctx.fillStyle = grad;
    ctx.beginPath(); ctx.moveTo(0,0);
    ctx.bezierCurveTo(len*0.28,-wid,len*0.72,-wid*0.82,len,0);
    ctx.bezierCurveTo(len*0.72,wid*0.82,len*0.28,wid,0,0);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(185,205,145,0.24)'; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.moveTo(4,0); ctx.lineTo(len*0.88,0); ctx.stroke();
    ctx.restore();
  }
  let seed = 42;
  const rand = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
  [[130,310],[175,345],[215,372],[385,295],[335,332],[295,355],[110,185],[160,222],[208,258],[405,175],[350,212],[302,244],[165,92],[212,130],[355,88],[308,126],[260,74],[256,155],[256,225],[255,310],[148,252],[362,248],[190,170],[326,168]]
    .forEach(([ax,ay], idx) => {
      for (let k = 0; k < 3; k++) drawLeaf(ax+(rand()-0.5)*32, ay+(rand()-0.5)*28, -Math.PI+rand()*Math.PI*2, 46+rand()*44, 16+rand()*14, (idx+k)%3);
    });
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; return tex;
}

function createPalmFrondTexture() {
  const c = document.createElement('canvas'); c.width = 256; c.height = 512;
  const ctx = c.getContext('2d'); ctx.clearRect(0, 0, 256, 512);
  ctx.strokeStyle = '#3c5432'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(128, 504); ctx.quadraticCurveTo(132, 256, 128, 18); ctx.stroke();
  for (let i = 0; i < 16; i++) {
    const f = i / 15, y = lerp(455, 42, f), span = Math.sin(Math.pow(f, 0.72) * Math.PI) * 116 + 18;
    [-1, 1].forEach((side) => {
      ctx.fillStyle = i % 2 === 0 ? '#2b4a2a' : '#395d34';
      ctx.beginPath(); ctx.moveTo(128, y);
      ctx.quadraticCurveTo(128 + side * span * 0.55, y - 18, 128 + side * span, y - 34);
      ctx.quadraticCurveTo(128 + side * span * 0.52, y - 6, 128, y + 7);
      ctx.closePath(); ctx.fill();
    });
  }
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; return tex;
}

function createKilimRugTexture(palette = 'indigo') {
  const c = document.createElement('canvas'); c.width = 512; c.height = 512;
  const ctx = c.getContext('2d');
  ctx.fillStyle = palette === 'indigo' ? '#252630' : '#3a322d'; ctx.fillRect(0, 0, 512, 512);
  const borders = palette === 'indigo' ? ['#c8bba6','#1c1f40','#2F00FF','#8b7b66','#21222a'] : ['#d1c2ab','#2e2938','#2538a8','#7c624a','#2c2623'];
  let inset = 14;
  borders.forEach((col, idx) => { ctx.strokeStyle = col; ctx.lineWidth = idx === 2 ? 12 : 8; ctx.strokeRect(inset, inset, 512 - inset * 2, 512 - inset * 2); inset += idx === 2 ? 16 : 12; });
  ctx.save(); ctx.beginPath(); ctx.rect(86, 86, 340, 340); ctx.clip();
  const cols = palette === 'indigo' ? ['#c9bda8','#2F00FF','#627098','#8a7a68','#1b1d28'] : ['#cfc0a7','#3542b8','#987c60','#5a4c42','#23202a'];
  for (let gy = 96; gy <= 416; gy += 64) {
    for (let gx = 96; gx <= 416; gx += 64) {
      ctx.fillStyle = cols[((gx + gy) / 64) % cols.length | 0];
      ctx.beginPath(); ctx.moveTo(gx, gy-26); ctx.lineTo(gx+26, gy); ctx.lineTo(gx, gy+26); ctx.lineTo(gx-26, gy); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#ddd3c2';
      ctx.beginPath(); ctx.moveTo(gx, gy-10); ctx.lineTo(gx+10, gy); ctx.lineTo(gx, gy+10); ctx.lineTo(gx-10, gy); ctx.closePath(); ctx.fill();
    }
  }
  ctx.restore();
  ctx.fillStyle = 'rgba(240,232,220,0.06)'; for (let y = 0; y < 512; y += 3) ctx.fillRect(0, y, 512, 1);
  ctx.fillStyle = 'rgba(15,14,14,0.08)'; for (let x = 0; x < 512; x += 4) ctx.fillRect(x, 0, 1, 512);
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; return tex;
}

function createGalleryArtworkTexture(variant) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 640;
  const ctx = c.getContext('2d');
  if (variant === 0) {
    ctx.fillStyle = '#e7e4de'; ctx.fillRect(0, 0, 512, 640);
    ctx.fillStyle = '#18181b'; ctx.fillRect(46, 54, 240, 380);
    ctx.fillStyle = '#2F00FF'; ctx.beginPath(); ctx.arc(330, 260, 118, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#18181b'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(46, 488); ctx.lineTo(466, 488); ctx.moveTo(46, 516); ctx.lineTo(310, 516); ctx.stroke();
  } else if (variant === 1) {
    ctx.fillStyle = '#1b1a19'; ctx.fillRect(0, 0, 512, 640);
    ctx.fillStyle = '#d9d4cb'; ctx.fillRect(40, 44, 432, 310);
    ctx.fillStyle = '#151517';
    ctx.beginPath(); ctx.arc(256, 200, 112, Math.PI, 0); ctx.lineTo(368, 354); ctx.lineTo(144, 354); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#2F00FF'; ctx.fillRect(40, 392, 165, 204);
    ctx.fillStyle = '#d9d4cb'; ctx.fillRect(228, 392, 244, 18); ctx.fillRect(228, 428, 190, 18); ctx.fillRect(228, 464, 220, 18);
  } else {
    ctx.fillStyle = '#222120'; ctx.fillRect(0, 0, 512, 640);
    ctx.strokeStyle = '#e5e0d6'; ctx.lineWidth = 3;
    for (let r = 48; r <= 192; r += 36) { ctx.beginPath(); ctx.arc(256, 360, r, Math.PI, 0); ctx.stroke(); }
    ctx.strokeStyle = '#2F00FF'; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(64, 360); ctx.lineTo(448, 360); ctx.moveTo(256, 90); ctx.lineTo(256, 560); ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; return tex;
}

function createSkyBackdropTexture() {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 512;
  const ctx = c.getContext('2d');
  // Ciel fin d'après-midi dorée + horizon urbain architectural (zéro vide blanc !)
  const g = ctx.createLinearGradient(0, 0, 0, 512);
  g.addColorStop(0.0, '#3a4b5e');
  g.addColorStop(0.32, '#62768b');
  g.addColorStop(0.58, '#b99b7c');
  g.addColorStop(0.78, '#dfb78c');
  g.addColorStop(1.0, '#6a5b4f');
  ctx.fillStyle = g; ctx.fillRect(0, 0, 1024, 512);

  // Nuages chauds rétroéclairés
  for (let i = 0; i < 20; i++) {
    const cx = (i * 113) % 1024, cy = 48 + ((i * 47) % 190), rx = 95 + (i % 4) * 52;
    const rg = ctx.createRadialGradient(cx, cy, 8, cx, cy, rx);
    rg.addColorStop(0, 'rgba(255,224,186,0.28)');
    rg.addColorStop(1, 'rgba(255,224,186,0)');
    ctx.fillStyle = rg; ctx.fillRect(cx - rx, cy - rx * 0.42, rx * 2, rx * 0.85);
  }

  // Silhouettes architecturales industrielles au loin (profondeur extérieure crédible)
  ctx.fillStyle = 'rgba(42, 46, 54, 0.72)';
  const bldgs = [
    [0, 295, 110, 217], [105, 250, 92, 262], [190, 315, 130, 197], [312, 225, 105, 287],
    [410, 275, 140, 237], [542, 238, 88, 274], [622, 290, 132, 222], [748, 215, 118, 297],
    [858, 270, 166, 242]
  ];
  bldgs.forEach(([bx, by, bw, bh]) => {
    ctx.fillRect(bx, by, bw, bh);
    // Fenêtres chaudes discrètes dans les immeubles d'en face
    ctx.fillStyle = 'rgba(255, 210, 148, 0.24)';
    for (let wy = by + 18; wy < 460; wy += 24) {
      for (let wx = bx + 12; wx < bx + bw - 14; wx += 18) {
        if ((wx + wy) % 3 !== 0) ctx.fillRect(wx, wy, 7, 11);
      }
    }
    ctx.fillStyle = 'rgba(42, 46, 54, 0.72)';
  });

  // Ligne d'arbres en contre-jour dans la cour extérieure
  ctx.fillStyle = 'rgba(28, 34, 30, 0.84)';
  for (let tx = 20; tx < 1020; tx += 62) {
    const r = 34 + (tx % 28);
    ctx.beginPath(); ctx.arc(tx, 435 - (tx % 22), r, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillRect(0, 445, 1024, 67);

  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; return tex;
}

function createJointedFloorTexture(baseImg) {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 1024;
  const ctx = c.getContext('2d'); ctx.drawImage(baseImg, 0, 0, 1024, 1024);
  ctx.fillStyle = 'rgba(130,128,124,0.14)'; ctx.fillRect(0, 0, 1024, 1024);
  ctx.strokeStyle = 'rgba(22,20,19,0.28)'; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.moveTo(0, 512); ctx.lineTo(1024, 512); ctx.moveTo(512, 0); ctx.lineTo(512, 1024); ctx.stroke();
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.wrapS = tex.wrapT = THREE.RepeatWrapping; return tex;
}

function createBoardFormedConcreteOverlay(baseImg) {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 1024;
  const ctx = c.getContext('2d'); ctx.drawImage(baseImg, 0, 0, 1024, 1024);
  ctx.strokeStyle = 'rgba(26,24,22,0.24)'; ctx.lineWidth = 3;
  for (let y = 128; y < 1024; y += 256) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(1024, y); ctx.stroke(); }
  ctx.fillStyle = 'rgba(22,20,18,0.44)';
  for (let y = 64; y < 1024; y += 256) {
    for (let x = 128; x < 1024; x += 256) { ctx.beginPath(); ctx.arc(x, y, 6.5, 0, Math.PI * 2); ctx.fill(); }
  }
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.wrapS = tex.wrapT = THREE.RepeatWrapping; return tex;
}

// Ombre de contact douce (blob shadow — Ch. 07 : ancre le mobilier au sol à coût GPU quasi nul)
function createContactShadowTexture() {
  const c = document.createElement('canvas'); c.width = 128; c.height = 128;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(64, 64, 6, 64, 64, 62);
  g.addColorStop(0.0, 'rgba(8, 7, 6, 0.56)');
  g.addColorStop(0.42, 'rgba(8, 7, 6, 0.30)');
  g.addColorStop(0.76, 'rgba(8, 7, 6, 0.08)');
  g.addColorStop(1.0, 'rgba(8, 7, 6, 0.0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// Plage de lumière zénithale douce projetée sur le béton brut
function createLightPoolTexture() {
  const c = document.createElement('canvas'); c.width = 128; c.height = 128;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(64, 64, 4, 64, 64, 62);
  g.addColorStop(0.0, 'rgba(255, 232, 198, 0.95)');
  g.addColorStop(0.45, 'rgba(255, 218, 174, 0.42)');
  g.addColorStop(1.0, 'rgba(255, 210, 160, 0.0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function hasWebGL() {
  try {
    const c = document.createElement('canvas');
    return !!(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl')));
  } catch (_) {
    return false;
  }
}

// ============================================================================
// CONSTRUCTION ARCHITECTURALE DU "WAREHOUSE HOME" + SUPPORTS PHYSIQUES 3D
// ============================================================================
function buildWarehouseHome(canvas, renderer, perf = { isLowEnd: false }) {
  const isLowEnd = !!perf.isLowEnd;
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x1e1c1a);
  scene.fog = new THREE.Fog(0x211e1b, 26, 74);

  const camera = new THREE.PerspectiveCamera(50, window.innerWidth / window.innerHeight, 0.1, 120);

  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();
  const fallbackEnv = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = fallbackEnv;
  scene.environmentIntensity = isLowEnd ? 0.68 : 0.60;

  // Sur appareils modestes : garde RoomEnvironment instantané (zéro téléchargement HDR 1,6 Mo)
  if (!isLowEnd) {
    new RGBELoader().load(
      'images/pbr/loft_env_1k.hdr',
      (hdrTex) => {
        const envRT = pmrem.fromEquirectangular(hdrTex);
        scene.environment = envRT.texture;
        scene.environmentIntensity = 0.86;
        hdrTex.dispose(); fallbackEnv.dispose();
      },
      undefined,
      () => {}
    );
  }

  const maxAniso = isLowEnd ? 2 : Math.min(8, renderer.capabilities.getMaxAnisotropy());
  const texLoader = new THREE.TextureLoader();
  function loadTex(url, rx = 1, ry = 1, isColor = false) {
    const t = texLoader.load(url);
    t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); t.anisotropy = maxAniso;
    if (isColor) t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }

  const matFloor = new THREE.MeshStandardMaterial({
    map: loadTex('images/pbr/floor_diff.jpg', 1, 1, true),
    normalMap: loadTex('images/pbr/floor_nor.jpg', 1, 1, false),
    normalScale: new THREE.Vector2(0.55, 0.55),
    roughnessMap: loadTex('images/pbr/floor_rough.jpg', 1, 1, false),
    color: new THREE.Color(0xa9a59e), roughness: 0.58, metalness: 0.10
  });
  const floorImg = new Image();
  floorImg.onload = () => { const jfTex = createJointedFloorTexture(floorImg); jfTex.anisotropy = maxAniso; matFloor.map = jfTex; matFloor.needsUpdate = true; };
  floorImg.src = 'images/pbr/floor_diff.jpg';

  const wallDiff = loadTex('images/pbr/wall_diff.jpg', 1, 1, true);
  const wallNor = loadTex('images/pbr/wall_nor.jpg', 1, 1, false);
  const wallRough = loadTex('images/pbr/wall_rough.jpg', 1, 1, false);

  const matWall = new THREE.MeshStandardMaterial({ map: wallDiff, normalMap: wallNor, normalScale: new THREE.Vector2(0.85, 0.85), roughnessMap: wallRough, color: 0xbbb6ae, roughness: 0.88, metalness: 0.03 });
  const matConcreteStruct = new THREE.MeshStandardMaterial({ map: wallDiff, normalMap: wallNor, normalScale: new THREE.Vector2(0.90, 0.90), roughnessMap: wallRough, color: 0xc5c0b8, roughness: 0.86, metalness: 0.04 });
  const matMezzConcrete = new THREE.MeshStandardMaterial({ map: wallDiff, normalMap: wallNor, normalScale: new THREE.Vector2(0.85, 0.85), roughnessMap: wallRough, color: 0xc7c2ba, roughness: 0.85, metalness: 0.04 });
  const boardImg = new Image();
  boardImg.onload = () => { const bfTex = createBoardFormedConcreteOverlay(boardImg); bfTex.anisotropy = maxAniso; matMezzConcrete.map = bfTex; matMezzConcrete.needsUpdate = true; };
  boardImg.src = 'images/pbr/wall_diff.jpg';

  const matDarkWood = new THREE.MeshStandardMaterial({
    map: loadTex('images/pbr/wood_diff.jpg', 1, 1, true), normalMap: loadTex('images/pbr/wood_nor.jpg', 1, 1, false),
    normalScale: new THREE.Vector2(0.85, 0.85), roughnessMap: loadTex('images/pbr/wood_rough.jpg', 1, 1, false),
    color: 0x7c5c43, roughness: 0.60, metalness: 0.04
  });
  const matWarmWalnut = new THREE.MeshStandardMaterial({
    map: loadTex('images/pbr/wood_diff.jpg', 1, 1, true), normalMap: loadTex('images/pbr/wood_nor.jpg', 1, 1, false),
    roughnessMap: loadTex('images/pbr/wood_rough.jpg', 1, 1, false), color: 0xa0754f, roughness: 0.54, metalness: 0.04
  });

  // Matériaux PBR calibrés selon la fiche matériaux du guide (Ch. 07) : contraste métal/velours/verre
  const matBlackSteel = new THREE.MeshStandardMaterial({ color: 0x1a1d22, roughness: 0.34, metalness: 0.90 });
  const matBrushedAlu = new THREE.MeshStandardMaterial({ color: 0xc0c4ca, roughness: 0.20, metalness: 0.94 });
  const matBrass = new THREE.MeshStandardMaterial({ color: 0xcfa75e, roughness: 0.18, metalness: 0.94 });
  const matPatinaSteel = new THREE.MeshStandardMaterial({ color: 0x2b3231, roughness: 0.46, metalness: 0.72 });
  const matPendantOuter = new THREE.MeshStandardMaterial({ color: 0x36322e, roughness: 0.58, metalness: 0.64, side: THREE.FrontSide });
  const matPendantInner = new THREE.MeshStandardMaterial({ color: 0xe2b278, emissive: 0xff9234, emissiveIntensity: 0.72, roughness: 0.45, metalness: 0.25, side: THREE.BackSide });

  const fabricNor = loadTex('images/pbr/fabric_nor.jpg', 5.0, 5.0, false);
  const fabricRough = loadTex('images/pbr/fabric_rough.jpg', 5.0, 5.0, false);

  const matBlueVelvet = new THREE.MeshPhysicalMaterial({
    color: 0x2806e8, normalMap: fabricNor, normalScale: new THREE.Vector2(0.75, 0.75),
    roughnessMap: fabricRough, roughness: 0.86, metalness: 0.0, sheen: 1.0, sheenRoughness: 0.48, sheenColor: 0x7060ff
  });
  const matBlueLeather = new THREE.MeshPhysicalMaterial({
    color: 0x2408d4, normalMap: fabricNor, normalScale: new THREE.Vector2(0.30, 0.30),
    roughness: 0.38, metalness: 0.05, clearcoat: 0.35, clearcoatRoughness: 0.40
  });
  const matPillowCharcoal = new THREE.MeshStandardMaterial({ color: 0x28282d, normalMap: fabricNor, roughness: 0.90 });
  const matPillowLinen = new THREE.MeshStandardMaterial({ color: 0xd5cab8, normalMap: fabricNor, roughness: 0.92 });
  const matArchivalPaper = new THREE.MeshStandardMaterial({ color: 0xf4f2ec, roughness: 0.92, metalness: 0.0 });
  const matGlass = new THREE.MeshPhysicalMaterial({ color: 0xdce6ee, roughness: 0.08, metalness: 0.12, transparent: true, opacity: 0.22, depthWrite: false });
  const skyTex = createSkyBackdropTexture();
  const matSkylightGlow = new THREE.MeshBasicMaterial({ map: skyTex, color: 0xaab9c8, fog: false });
  const matWarmBulb = new THREE.MeshBasicMaterial({ color: 0xffd79e, fog: false });

  const matBark = new THREE.MeshStandardMaterial({ map: loadTex('images/pbr/wood_diff.jpg', 1, 2, true), color: 0x524133, roughness: 0.94 });
  const matFicusBranch = new THREE.MeshStandardMaterial({ map: createBotanicalBranchTexture(), alphaTest: 0.36, roughness: 0.68, metalness: 0.02, side: THREE.DoubleSide });
  const matPalmFrond = new THREE.MeshStandardMaterial({ map: createPalmFrondTexture(), alphaTest: 0.32, roughness: 0.64, metalness: 0.02, side: THREE.DoubleSide });
  const matTerracotta = new THREE.MeshStandardMaterial({ color: 0x7c5642, roughness: 0.88 });
  const matStonePot = new THREE.MeshStandardMaterial({ map: wallDiff, normalMap: wallNor, color: 0x8e8980, roughness: 0.92 });
  const matSoil = new THREE.MeshStandardMaterial({ color: 0x261f1a, roughness: 0.96 });
  const matContactShadow = new THREE.MeshBasicMaterial({
    map: createContactShadowTexture(), transparent: true, opacity: 0.88, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1
  });
  const matLightPool = new THREE.MeshBasicMaterial({
    map: createLightPoolTexture(), transparent: true, opacity: 0.085, depthWrite: false, blending: THREE.AdditiveBlending
  });

  // Batching InstancedMesh (Ch. 10 : divise les draw calls par ~4 pour tourner à 60 fps même sur appareils modestes)
  const BATCHABLE_MATS = new Set([
    matBlackSteel, matPatinaSteel, matBrushedAlu, matBrass, matWarmBulb,
    matPillowCharcoal, matPillowLinen, matArchivalPaper, matBlueVelvet, matBlueLeather
  ]);
  const boxBatches = new Map();
  const contactShadowEntries = [];
  const ficusCardEntries = [];
  const palmFrondEntries = [];
  const _dummy = new THREE.Object3D();

  function addContactShadow(x, y, z, w, d, ry = 0) {
    contactShadowEntries.push({ x, y: y + 0.008, z, w, d, ry });
  }

  function addBox(w, h, d, mat, x, y, z, opts = {}) {
    if (BATCHABLE_MATS.has(mat)) {
      const key = opts.cast ? `${mat.uuid}_cast` : mat.uuid;
      let bucket = boxBatches.get(key);
      if (!bucket) { bucket = { mat, cast: !!opts.cast, recv: opts.recv !== false, items: [] }; boxBatches.set(key, bucket); }
      bucket.items.push({ w, h, d, x, y, z, rx: opts.rx || 0, ry: opts.ry || 0, rz: opts.rz || 0, order: opts.order || 'XYZ' });
      return null;
    }
    const tile = opts.tile || (mat === matDarkWood || mat === matWarmWalnut ? 1.8 : 3.6);
    const m = new THREE.Mesh(createMetricBoxGeo(w, h, d, tile), mat);
    m.position.set(x, y, z);
    if (opts.order) m.rotation.order = opts.order;
    if (opts.rx) m.rotation.x = opts.rx;
    if (opts.ry) m.rotation.y = opts.ry;
    if (opts.rz) m.rotation.z = opts.rz;
    if (opts.cast && !isLowEnd) m.castShadow = true;
    if (opts.recv !== false && !isLowEnd) m.receiveShadow = true;
    scene.add(m);
    return m;
  }

  // Enveloppe structurelle
  addBox(28.4, 0.4, 42.4, matFloor, 0, -0.2, -13.0, { tile: 7.2, recv: true });
  addBox(28.4, 9.4, 0.5, matWall, 0, 4.7, -34.25, { tile: 4.2, recv: true });
  addBox(28.4, 9.4, 0.5, matWall, 0, 4.7, 8.25, { tile: 4.2, recv: true });

  addBox(0.5, 5.4, 42.4, matWall, 14.25, 2.7, -13.0, { tile: 4.2, recv: true });
  addBox(0.5, 4.0, 7.2, matWall, 14.25, 7.4, 4.6, { tile: 4.2, recv: true });
  addBox(0.5, 4.0, 19.2, matWall, 14.25, 7.4, -24.6, { tile: 4.2, recv: true });
  addBox(0.5, 1.0, 16.0, matWall, 14.25, 8.9, -7.0, { tile: 4.2, recv: true });
  addBox(0.18, 0.16, 16.1, matPatinaSteel, 14.02, 5.45, -7.0);
  addBox(0.18, 0.16, 16.1, matPatinaSteel, 14.02, 8.35, -7.0);
  addBox(0.14, 0.10, 16.0, matPatinaSteel, 14.02, 6.75, -7.0);
  for (let mz = -15; mz <= 1; mz += 2.0) addBox(0.14, 2.95, 0.09, matPatinaSteel, 14.02, 6.9, mz);
  const eastSkyPanel = new THREE.Mesh(new THREE.PlaneGeometry(16.0, 3.0), new THREE.MeshBasicMaterial({ map: skyTex, color: 0xc8b59e, fog: false }));
  eastSkyPanel.rotation.y = -Math.PI / 2; eastSkyPanel.position.set(14.55, 6.9, -7.0); scene.add(eastSkyPanel);

  addBox(0.5, 9.4, 4.2, matWall, -14.25, 4.7, 6.1, { tile: 4.2, recv: true });
  addBox(0.5, 9.4, 2.2, matWall, -14.25, 4.7, -33.1, { tile: 4.2, recv: true });
  addBox(0.5, 0.45, 36.2, matConcreteStruct, -14.1, 0.225, -14.0);
  addBox(0.5, 0.65, 36.2, matConcreteStruct, -14.1, 9.0, -14.0);
  for (let wz = -32; wz <= 4; wz += 3.0) addBox(0.22, 8.5, 0.11, matBlackSteel, -13.98, 4.65, wz, { cast: true });
  [3.05, 5.95, 8.62].forEach((wy) => addBox(0.18, 0.11, 36.0, matBlackSteel, -13.98, wy, -14.0));
  const westGlass = new THREE.Mesh(new THREE.PlaneGeometry(36.0, 8.3), matGlass);
  westGlass.rotation.y = Math.PI / 2; westGlass.position.set(-14.04, 4.6, -14.0); scene.add(westGlass);

  const westSky = new THREE.Mesh(new THREE.PlaneGeometry(54, 24), new THREE.MeshBasicMaterial({ map: skyTex, fog: false }));
  westSky.rotation.y = Math.PI / 2; westSky.position.set(-23.0, 6.8, -14.0); scene.add(westSky);
  addBox(9.0, 0.3, 44, matConcreteStruct, -18.5, -0.25, -14.0);
  for (let ez = -30; ez <= 2; ez += 8.0) addBox(1.4, 11.5, 0.9, matWall, -16.8, 5.5, ez, { tile: 4.0 });
  // Arbres & façades de cour extérieure visibles à travers la grande verrière Ouest
  if (!isLowEnd) {
    [-28, -20, -11, -3].forEach((tz) => addIndoorTree(-17.8, 0, tz, 1.85, matStonePot));
  }

  // Plages de lumière naturelle projetées sur le béton (verrière zénithale + baie vitrée Ouest)
  [
    { x: -0.35, y: 0.012, z: -5.8, w: 9.2, d: 14.5 },
    { x: -8.6,  y: 0.012, z: -12.5, w: 8.5, d: 18.0 },
    { x:  0.0,  y: 0.012, z: -30.0, w: 8.0, d: 7.5 }
  ].forEach((lp) => {
    const pool = new THREE.Mesh(new THREE.PlaneGeometry(lp.w, lp.d), matLightPool);
    pool.rotation.x = -Math.PI / 2;
    pool.position.set(lp.x, lp.y, lp.z);
    scene.add(pool);
  });

  // Tirants acier noir & gaine technique industrielle sous voûte (habille le volume haut)
  for (let rz = -26; rz <= -2; rz += 8.0) {
    addBox(11.0, 0.045, 0.045, matBlackSteel, 0, 8.22, rz);
  }
  const hvacDuct = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 34.0, 14), matPatinaSteel);
  hvacDuct.rotation.x = Math.PI / 2;
  hvacDuct.position.set(-8.6, 8.55, -14.0);
  scene.add(hvacDuct);
  const hvacDuctEast = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 34.0, 14), matPatinaSteel);
  hvacDuctEast.rotation.x = Math.PI / 2;
  hvacDuctEast.position.set(8.6, 8.55, -14.0);
  scene.add(hvacDuctEast);

  addBox(8.8, 0.5, 42.4, matConcreteStruct, -9.8, 9.45, -13.0, { tile: 4.5 });
  addBox(8.8, 0.5, 42.4, matConcreteStruct,  9.8, 9.45, -13.0, { tile: 4.5 });
  addBox(11.2, 0.5, 6.4, matConcreteStruct,  0.0, 9.45,  5.2, { tile: 4.5 });
  addBox(11.2, 0.5, 20.4, matConcreteStruct, 0.0, 9.45, -24.2, { tile: 4.5 });
  addBox(0.55, 0.92, 16.4, matConcreteStruct, -5.45, 9.0, -6.0, { cast: true });
  addBox(0.55, 0.92, 16.4, matConcreteStruct,  5.45, 9.0, -6.0, { cast: true });
  addBox(11.4, 0.92, 0.55, matConcreteStruct,  0.0,  9.0,  2.0, { cast: true });
  addBox(11.4, 0.92, 0.55, matConcreteStruct,  0.0,  9.0, -14.0, { cast: true });
  for (let bz = -30; bz <= 2; bz += 8.0) {
    addBox(8.4, 0.52, 0.42, matConcreteStruct, -9.8, 8.95, bz);
    addBox(8.4, 0.52, 0.42, matConcreteStruct,  9.8, 8.95, bz);
    if (bz <= -14) addBox(11.2, 0.52, 0.42, matConcreteStruct, 0.0, 8.95, bz);
  }

  const skySlope = 0.25, halfSpan = 5.6, slopeLen = halfSpan / Math.cos(skySlope);
  const skyBaseY = 9.45, ridgeY = skyBaseY + Math.tan(skySlope) * halfSpan;
  [-1, 1].forEach((side) => {
    const plane = new THREE.Mesh(new THREE.PlaneGeometry(slopeLen, 16.2), matSkylightGlow);
    plane.position.set(side * halfSpan * 0.5, (skyBaseY + ridgeY) * 0.5, -6.0);
    plane.rotation.x = Math.PI / 2; plane.rotation.y = side * skySlope; scene.add(plane);
    for (let k = 1; k <= 4; k++) { const f = k / 5; addBox(0.08, 0.11, 16.1, matBlackSteel, side * halfSpan * f, lerp(ridgeY, skyBaseY, f) - 0.06, -6.0); }
  });
  addBox(0.14, 0.22, 16.2, matBlackSteel, 0, ridgeY - 0.05, -6.0);
  for (let sz = -14; sz <= 2; sz += 2.0) {
    [-1, 1].forEach((side) => addBox(slopeLen, 0.12, 0.09, matBlackSteel, side * halfSpan * 0.5, (skyBaseY + ridgeY) * 0.5 - 0.05, sz, { rz: -side * skySlope }));
  }

  // Colonnade & Arches
  const COL_XS = [-5.6, 5.6], COL_ZS = [2.0, -6.0, -14.0, -22.0, -30.0];
  COL_XS.forEach((cx) => {
    COL_ZS.forEach((cz) => {
      addBox(0.62, 8.9, 0.62, matConcreteStruct, cx, 4.45, cz, { tile: 3.2, cast: true });
      addBox(0.70, 1.65, 0.70, matPatinaSteel, cx, 0.825, cz, { cast: true });
      addBox(0.74, 0.07, 0.74, matBlackSteel, cx, 1.62, cz);
      addBox(0.74, 0.07, 0.74, matBlackSteel, cx, 0.85, cz);
      addBox(0.84, 0.24, 0.84, matConcreteStruct, cx, 8.45, cz);
    });
    addBox(0.58, 0.75, 42.0, matConcreteStruct, cx, 8.85, -13.0, { tile: 3.6 });
  });

  function createSegmentalArchMesh(span, totalH, curveRise, thickness, mat) {
    const halfW = span * 0.5, rx = halfW * 0.90, ry = Math.min(curveRise, totalH - 0.55);
    const shape = new THREE.Shape();
    shape.moveTo(-halfW, 0); shape.lineTo(-halfW, totalH); shape.lineTo(halfW, totalH); shape.lineTo(halfW, 0);
    shape.lineTo(rx, 0); shape.absellipse(0, 0, rx, ry, 0, Math.PI, false, 0); shape.lineTo(-halfW, 0);
    const geo = new THREE.ExtrudeGeometry(shape, { depth: thickness, bevelEnabled: false, curveSegments: 24 });
    geo.translate(0, 0, -thickness * 0.5);
    const uv = geo.attributes.uv;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / 3.6, uv.getY(i) / 3.6);
    const mesh = new THREE.Mesh(geo, mat); mesh.castShadow = true; mesh.receiveShadow = true; return mesh;
  }

  [-2.0, -10.0, -18.0].forEach((zMid) => {
    COL_XS.forEach((cx) => {
      const arch = createSegmentalArchMesh(7.4, 2.55, 1.55, 0.52, matConcreteStruct);
      arch.rotation.y = Math.PI / 2; arch.position.set(cx, 6.15, zMid); scene.add(arch);
    });
  });
  [2.0, -14.0].forEach((az) => {
    const tArch = createSegmentalArchMesh(10.6, 2.55, 1.65, 0.54, matConcreteStruct);
    tArch.position.set(0, 6.15, az); scene.add(tArch);
  });

  // Mezzanine & Escalier
  const MEZZ_Y = 4.40, MEZZ_THICK = 0.42, MEZZ_MID_Y = MEZZ_Y - MEZZ_THICK * 0.5;
  addBox(8.4, MEZZ_THICK, 30.0, matMezzConcrete, 9.8, MEZZ_MID_Y, -19.0, { tile: 4.0, cast: true });
  addBox(2.05, MEZZ_THICK, 2.2, matMezzConcrete, 4.62, MEZZ_MID_Y, -5.1, { tile: 3.6, cast: true });
  addBox(0.18, 3.98, 0.18, matBlackSteel, 3.76, 1.99, -4.15, { cast: true });
  addBox(0.32, 0.06, 0.32, matBlackSteel, 3.76, 0.03, -4.15);

  addBox(11.4, MEZZ_THICK, 10.0, matMezzConcrete, 0.0, MEZZ_MID_Y, -29.0, { tile: 4.0, cast: true });
  addBox(11.4, 0.85, 0.24, matMezzConcrete, 0.0, MEZZ_Y + 0.22, -24.0, { tile: 3.6, cast: true });
  addBox(0.22, 0.92, 17.8, matMezzConcrete, 5.65, MEZZ_Y + 0.46, -15.1, { tile: 3.6, cast: true });
  addBox(0.06, 0.05, 17.8, matBlackSteel, 5.65, MEZZ_Y + 0.98, -15.1);

  addBox(0.06, 0.05, 2.2, matBlackSteel, 3.68, MEZZ_Y + 0.98, -5.1);
  addBox(0.06, 0.03, 2.2, matBlackSteel, 3.68, MEZZ_Y + 0.52, -5.1);
  addBox(1.98, 0.05, 0.06, matBlackSteel, 4.66, MEZZ_Y + 0.98, -6.15);
  addBox(1.98, 0.03, 0.06, matBlackSteel, 4.66, MEZZ_Y + 0.52, -6.15);
  [-4.05, -5.1, -6.15].forEach((pz) => addBox(0.05, 0.98, 0.05, matBlackSteel, 3.68, MEZZ_Y + 0.49, pz));
  addBox(0.05, 0.98, 0.05, matBlackSteel, 4.65, MEZZ_Y + 0.49, -6.15);

  addBox(11.3, 0.05, 0.05, matBlackSteel, 0.0, MEZZ_Y + 1.02, -24.0);
  for (let rx = -5.4; rx <= 5.4; rx += 1.8) addBox(0.04, 0.42, 0.04, matBlackSteel, rx, MEZZ_Y + 0.82, -24.0);
  addBox(0.22, 0.92, 10.0, matMezzConcrete, -5.6, MEZZ_Y + 0.46, -29.0, { tile: 3.6 });
  addBox(0.05, 0.05, 10.0, matBlackSteel, -5.6, MEZZ_Y + 0.98, -29.0);

  const stairStartZ = 1.8, stairEndZ = -4.0, stairRun = stairStartZ - stairEndZ, stairRise = MEZZ_Y;
  const stairLen = Math.hypot(stairRun, stairRise), stairAngle = Math.atan2(stairRise, stairRun);
  const stairSteps = 18, stairCenterX = 4.60, stairWidth = 1.66;
  addBox(1.82, 0.40, 0.08, matBlackSteel, stairCenterX, MEZZ_MID_Y, stairEndZ + 0.04);
  [stairCenterX - stairWidth * 0.46, stairCenterX + stairWidth * 0.46].forEach((sx) => {
    addBox(0.08, 0.26, stairLen - 0.14, matBlackSteel, sx, stairRise * 0.5 - 0.10, (stairStartZ + stairEndZ) * 0.5 + 0.05, { rx: stairAngle, cast: true });
    addBox(0.22, 0.04, 0.34, matBlackSteel, sx, 0.02, stairStartZ);
  });
  addBox(0.12, 2.02, 0.12, matBlackSteel, stairCenterX - stairWidth * 0.46, 1.01, -1.1, { cast: true });
  const stepRise = stairRise / stairSteps, stepRun = stairRun / stairSteps;
  for (let s = 0; s < stairSteps; s++) addBox(stairWidth, 0.07, stepRun + 0.04, matDarkWood, stairCenterX, (s + 1) * stepRise - 0.035, stairStartZ - (s + 0.5) * stepRun, { cast: true });
  const railX = stairCenterX - stairWidth * 0.48;
  addBox(0.05, 0.05, stairLen, matBlackSteel, railX, stairRise * 0.5 + 0.96, (stairStartZ + stairEndZ) * 0.5, { rx: stairAngle });
  addBox(0.03, 0.03, stairLen, matBlackSteel, railX, stairRise * 0.5 + 0.50, (stairStartZ + stairEndZ) * 0.5, { rx: stairAngle });
  for (let b = 0; b <= 6; b++) { const f = b / 6; addBox(0.04, 1.0, 0.04, matBlackSteel, railX, lerp(0, stairRise, f) + 0.48, lerp(stairStartZ, stairEndZ, f)); }

  addBox(0.06, 0.06, 17.6, matBlackSteel, 5.42, MEZZ_Y - 0.14, -15.2);
  addBox(11.0, 0.06, 0.06, matBlackSteel, 0.0, MEZZ_Y - 0.14, -23.82);
  [[5.42,MEZZ_Y-0.24,-8.5],[5.42,MEZZ_Y-0.24,-13.5],[5.42,MEZZ_Y-0.24,-18.5],[5.42,MEZZ_Y-0.24,-22.5],[-3.5,MEZZ_Y-0.24,-23.82],[0,MEZZ_Y-0.24,-23.82],[3.5,MEZZ_Y-0.24,-23.82]]
    .forEach(([tx, ty, tz]) => {
      const body = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.075, 0.18, 12), matBlackSteel);
      body.position.set(tx, ty, tz); body.rotation.z = 0.45; scene.add(body);
      const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.055, 10, 8), matWarmBulb);
      bulb.position.set(tx - 0.04, ty - 0.06, tz); scene.add(bulb);
    });

  // Helpers botaniques & mobilier (feuillages et ombres de contact regroupés en InstancedMesh)
  function addIndoorTree(x, y, z, scale = 1.0, potMat = matStonePot) {
    const g = new THREE.Group(); g.position.set(x, y, z);
    const potH = 0.62 * scale;
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.35 * scale, 0.28 * scale, potH, 14), potMat);
    pot.position.y = potH * 0.5; pot.castShadow = !isLowEnd; pot.receiveShadow = !isLowEnd; g.add(pot);
    const soil = new THREE.Mesh(new THREE.CylinderGeometry(0.32 * scale, 0.32 * scale, 0.04, 12), matSoil);
    soil.position.y = potH - 0.01; g.add(soil);
    addContactShadow(x, y, z, 1.18 * scale, 1.18 * scale);
    const trunkH = 2.65 * scale;
    const t1 = new THREE.Mesh(new THREE.CylinderGeometry(0.055 * scale, 0.08 * scale, trunkH * 0.55, 7), matBark);
    t1.position.set(0.08 * scale, potH + trunkH * 0.26, 0.02 * scale); t1.rotation.z = -0.14; t1.castShadow = !isLowEnd; g.add(t1);
    const t2 = new THREE.Mesh(new THREE.CylinderGeometry(0.032 * scale, 0.055 * scale, trunkH * 0.55, 7), matBark);
    t2.position.set(0.22 * scale, potH + trunkH * 0.74, 0.04 * scale); t2.rotation.z = -0.06; t2.castShadow = !isLowEnd; g.add(t2);
    [{p:[-0.22,0.72,0.14],r:[0.22,0,0.65],len:1.25},{p:[0.52,0.78,-0.14],r:[-0.18,0,-0.58],len:1.20},{p:[0.16,0.92,0.34],r:[0.55,0,-0.12],len:1.05},{p:[0.10,0.86,-0.36],r:[-0.52,0,0.18],len:1.08}]
      .forEach((br) => { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.014*scale,0.028*scale,br.len*scale,5), matBark); b.position.set(br.p[0]*scale, potH+trunkH*br.p[1], br.p[2]*scale); b.rotation.set(...br.r); g.add(b); });
    let seed = Math.round(Math.abs(x * 31 + z * 17)) + 11;
    const rand = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
    const cardCount = isLowEnd ? 12 : 24;
    for (let i = 0; i < cardCount; i++) {
      const phi = rand() * Math.PI * 2, rad = (0.18 + Math.pow(rand(), 0.75) * 0.88) * scale;
      const s = (0.72 + rand() * 0.52) * 1.05 * scale;
      ficusCardEntries.push({
        x: x + (0.18 * scale) + Math.cos(phi) * rad,
        y: y + potH + (0.62 + rand() * 0.64) * trunkH,
        z: z + Math.sin(phi) * rad * 0.92,
        rx: (rand() - 0.5) * 0.95, ry: phi + (rand() - 0.5) * 1.4, rz: (rand() - 0.5) * 0.85,
        sx: s, sy: s
      });
    }
    const tuftCount = isLowEnd ? 4 : 6;
    for (let k = 0; k < tuftCount; k++) {
      const ang = (k / tuftCount) * Math.PI * 2;
      palmFrondEntries.push({
        x: x + Math.cos(ang) * 0.16 * scale,
        y: y + potH + 0.34 * scale,
        z: z + Math.sin(ang) * 0.16 * scale,
        rx: 0.32, ry: -ang, rz: 0,
        sx: 0.42 * scale, sy: 0.85 * scale
      });
    }
    scene.add(g);
  }

  function addPottedPalm(x, y, z, scale = 1.0, potMat = matTerracotta) {
    const potH = 0.46 * scale;
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.25 * scale, 0.19 * scale, potH, 12), potMat);
    pot.position.set(x, y + potH * 0.5, z); pot.castShadow = !isLowEnd; pot.receiveShadow = !isLowEnd; scene.add(pot);
    addContactShadow(x, y, z, 0.86 * scale, 0.86 * scale);
    const frondCount = isLowEnd ? 6 : 10;
    for (let i = 0; i < frondCount; i++) {
      const ang = (i / frondCount) * Math.PI * 2 + (i % 2) * 0.18, frondH = (1.18 + (i % 3) * 0.26) * scale;
      palmFrondEntries.push({
        x: x + Math.cos(ang) * 0.30 * scale,
        y: y + potH + frondH * 0.40,
        z: z + Math.sin(ang) * 0.30 * scale,
        rx: 0.48 + (i % 3) * 0.16, ry: -ang + Math.PI * 0.5, rz: 0,
        sx: 0.58 * scale, sy: frondH
      });
    }
  }

  function addBlueVelvetSofa(x, y, z, ry = 0, modules = 2) {
    const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry;
    const modW = 1.08, totalW = modW * modules;
    addContactShadow(x, y, z, totalW + 0.32, 1.38, ry);
    for (let m = 0; m < modules; m++) {
      const mx = -totalW * 0.5 + modW * (m + 0.5);
      const base = new THREE.Mesh(new THREE.BoxGeometry(modW - 0.04, 0.07, 1.02), matDarkWood); base.position.set(mx, 0.035, 0); g.add(base);
      const seat = new THREE.Mesh(new THREE.BoxGeometry(modW - 0.03, 0.30, 1.04), matBlueVelvet); seat.position.set(mx, 0.22, 0.02); seat.castShadow = !isLowEnd; seat.receiveShadow = !isLowEnd; g.add(seat);
      const frontRoll = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, modW - 0.05, 12), matBlueVelvet); frontRoll.rotation.z = Math.PI / 2; frontRoll.position.set(mx, 0.23, 0.52); frontRoll.castShadow = !isLowEnd; g.add(frontRoll);
      const back = new THREE.Mesh(new THREE.BoxGeometry(modW - 0.04, 0.52, 0.26), matBlueVelvet); back.position.set(mx, 0.48, -0.38); back.rotation.x = -0.22; back.castShadow = !isLowEnd; back.receiveShadow = !isLowEnd; g.add(back);
      const topRoll = new THREE.Mesh(new THREE.CylinderGeometry(0.125, 0.125, modW - 0.06, 12), matBlueVelvet); topRoll.rotation.z = Math.PI / 2; topRoll.position.set(mx, 0.72, -0.43); g.add(topRoll);
      const pillow = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.36, 0.13), m % 2 === 0 ? matPillowLinen : matPillowCharcoal);
      pillow.position.set(mx + (m % 2 === 0 ? -0.18 : 0.16), 0.52, -0.17); pillow.rotation.set(-0.28, m % 2 === 0 ? 0.22 : -0.18, 0.06); pillow.castShadow = !isLowEnd; g.add(pillow);
    }
    scene.add(g);
  }

  function addBlueMidCenturyChair(x, y, z, ry = 0) {
    const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry;
    addContactShadow(x, y, z, 1.12, 1.12, ry);
    [[-0.32,0.28],[0.32,0.28],[-0.32,-0.30],[0.32,-0.30]].forEach(([lx,lz]) => {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.022,0.016,0.42,8), matWarmWalnut);
      leg.position.set(lx,0.20,lz); leg.rotation.x = lz > 0 ? 0.12 : -0.16; leg.castShadow = !isLowEnd; g.add(leg);
    });
    [-0.35,0.35].forEach((ax) => {
      const arm = new THREE.Mesh(new THREE.BoxGeometry(0.055,0.045,0.68), matWarmWalnut); arm.position.set(ax,0.56,-0.02); arm.castShadow = !isLowEnd; g.add(arm);
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.045,0.22,0.045), matWarmWalnut); post.position.set(ax,0.44,0.24); g.add(post);
    });
    const seat = new THREE.Mesh(new THREE.BoxGeometry(0.64,0.14,0.64), matBlueLeather); seat.position.set(0,0.39,0.01); seat.rotation.x = -0.08; seat.castShadow = !isLowEnd; g.add(seat);
    const back = new THREE.Mesh(new THREE.BoxGeometry(0.64,0.48,0.13), matBlueLeather); back.position.set(0,0.64,-0.28); back.rotation.x = -0.26; back.castShadow = !isLowEnd; g.add(back);
    scene.add(g);
  }

  function addIndustrialPendant(x, topY, lampY, z) {
    const cableLen = Math.max(0.4, topY - lampY - 0.35);
    const cable = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, cableLen, 6), matBlackSteel); cable.position.set(x, lampY + 0.35 + cableLen * 0.5, z); scene.add(cable);
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.17, 0.24, 16), matPendantOuter); neck.position.set(x, lampY + 0.24, z); scene.add(neck);
    const domeGeo = new THREE.CylinderGeometry(0.17, 0.46, 0.34, 20, 1, true);
    const outerDome = new THREE.Mesh(domeGeo, matPendantOuter); outerDome.position.set(x, lampY, z); outerDome.castShadow = true; scene.add(outerDome);
    const innerDome = new THREE.Mesh(domeGeo, matPendantInner); innerDome.position.set(x, lampY, z); scene.add(innerDome);
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 10), matWarmBulb); bulb.position.set(x, lampY - 0.03, z); scene.add(bulb);
  }

  function addFramedArtwork(x, y, z, w, h, ry, variant) {
    const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry;
    const frame = new THREE.Mesh(new THREE.BoxGeometry(w + 0.09, h + 0.09, 0.06), matBlackSteel); frame.castShadow = true; g.add(frame);
    const canvasMesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: createGalleryArtworkTexture(variant), roughness: 0.72, metalness: 0.02 }));
    canvasMesh.position.z = 0.035; g.add(canvasMesh);
    const lampBar = new THREE.Mesh(new THREE.BoxGeometry(w * 0.36, 0.04, 0.14), matBlackSteel); lampBar.position.set(0, h * 0.5 + 0.16, 0.09); g.add(lampBar);
    const lampGlow = new THREE.Mesh(new THREE.BoxGeometry(w * 0.32, 0.02, 0.05), matWarmBulb); lampGlow.position.set(0, h * 0.5 + 0.135, 0.12); g.add(lampGlow);
    scene.add(g);
  }

  // --- SUPPORT 1 : GRANDE TABLE BOIS + TAPIS + FEUILLE PARCOURS (#station-5) ---
  const hallRug = new THREE.Mesh(
    new THREE.PlaneGeometry(4.6, 7.2),
    new THREE.MeshStandardMaterial({ map: createKilimRugTexture('warm'), normalMap: fabricNor, roughness: 0.94 })
  );
  hallRug.rotation.x = -Math.PI / 2;
  hallRug.position.set(0.05, 0.015, -5.8);
  hallRug.receiveShadow = true;
  scene.add(hallRug);

  addBox(1.96, 0.14, 5.6, matDarkWood, -0.35, 0.78, -5.8, { cast: true });
  addBox(1.10, 0.72, 0.24, matDarkWood, -0.35, 0.36, -3.8, { cast: true });
  addBox(1.10, 0.72, 0.24, matDarkWood, -0.35, 0.36, -7.8, { cast: true });
  addBox(0.46, 0.07, 4.6, matDarkWood, 1.12, 0.45, -5.8, { cast: true });
  addBox(0.36, 0.42, 0.16, matDarkWood, 1.12, 0.21, -4.1, { cast: true });
  addBox(0.36, 0.42, 0.16, matDarkWood, 1.12, 0.21, -7.5, { cast: true });
  [-7.1, -5.8, -4.5].forEach((cz, idx) => addBox(0.40, 0.06, 0.48, idx === 1 ? matBlueVelvet : matPillowCharcoal, 1.12, 0.51, cz));
  addBlueMidCenturyChair(-0.35, 0, -2.30, Math.PI);

  addBox(1.58, 0.012, 0.96, matArchivalPaper, -0.35, 0.868, -5.75, { rx: 0.045 });
  addBox(1.56, 0.006, 0.94, matPillowLinen, -0.33, 0.851, -5.77, { ry: -0.02 });
  addBox(0.055, 0.016, 0.54, matBrushedAlu, 0.52, 0.858, -5.75, { ry: 0.06 });
  const paperweight = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.048, 0.038, 18), matBrass); paperweight.position.set(-1.20, 0.87, -5.32); scene.add(paperweight);
  const pen = new THREE.Mesh(new THREE.CylinderGeometry(0.007, 0.007, 0.20, 8), matBlueLeather); pen.rotation.z = Math.PI / 2; pen.rotation.y = -0.22; pen.position.set(0.18, 0.858, -5.12); scene.add(pen);
  const vase = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.105, 0.34, 14), matStonePot); vase.position.set(-0.88, 1.02, -7.45); scene.add(vase);

  // Mobilier d'atelier vivant dans le Hall : crédence maquette d'architecture + lampadaire + végétation
  addBox(0.85, 0.78, 3.2, matWarmWalnut, 8.6, 0.39, -3.4, { cast: true });
  addBox(0.90, 0.05, 3.28, matBlackSteel, 8.6, 0.80, -3.4);
  // Maquette architecturale miniature (socle béton + volumes structurels & touche bleu #2F00FF)
  addBox(0.56, 0.05, 0.86, matConcreteStruct, 8.6, 0.85, -3.4, { cast: true });
  addBox(0.22, 0.36, 0.22, matArchivalPaper, 8.55, 1.05, -3.56, { cast: true });
  addBox(0.18, 0.54, 0.18, matConcreteStruct, 8.64, 1.14, -3.28, { cast: true });
  addBox(0.46, 0.06, 0.14, matBlueVelvet, 8.58, 1.24, -3.42, { cast: true });
  addBox(0.32, 0.09, 0.26, matBlueLeather, 8.6, 0.87, -2.35, { ry: 0.12 });
  addBox(0.30, 0.07, 0.24, matPillowCharcoal, 8.6, 0.95, -2.35, { ry: -0.08 });
  // Lampadaire arc industriel chaud côté ouest du Hall
  const lampBase = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.28, 0.05, 16), matBlackSteel); lampBase.position.set(-4.1, 0.025, -8.6); scene.add(lampBase);
  addBox(0.045, 2.35, 0.045, matBlackSteel, -4.1, 1.18, -8.6);
  const lampShade = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.28, 0.26, 16), matPendantOuter); lampShade.position.set(-3.85, 2.32, -8.6); lampShade.rotation.z = 0.25; scene.add(lampShade);
  const lampOrb = new THREE.Mesh(new THREE.SphereGeometry(0.08, 10, 8), matWarmBulb); lampOrb.position.set(-3.82, 2.26, -8.6); scene.add(lampOrb);
  addFramedArtwork(13.92, 2.35, -3.2, 2.0, 2.5, -Math.PI / 2, 0);

  addIndustrialPendant(-0.35, ridgeY, 3.95, -4.4);
  addIndustrialPendant(-0.35, ridgeY, 3.95, -7.2);
  addIndoorTree(-4.3, 0, -4.6, 1.42, matStonePot);
  addPottedPalm(-5.1, 0, 1.1, 1.18, matStonePot);
  addIndoorTree(3.1, 0, -0.8, 1.05, matTerracotta);
  // Jardinières végétales le long du garde-corps mezzanine
  [-9.0, -15.5, -21.5].forEach((pz) => addPottedPalm(6.2, MEZZ_Y, pz, 0.72, matStonePot));

  // --- SUPPORT 2 : PANNEAU MÉTALLIQUE BOULONNÉ MUR EST (#station-cert) ---
  addBlueMidCenturyChair(11.6, 0, -9.4, -1.15);
  addBlueMidCenturyChair(11.6, 0, -14.4, -2.05);
  const roundTop = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.05, 18), matWarmWalnut); roundTop.position.set(10.3, 0.52, -13.9); roundTop.castShadow = true; scene.add(roundTop);
  const roundLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.06, 0.50, 10), matBlackSteel); roundLeg.position.set(10.3, 0.25, -13.9); scene.add(roundLeg);
  addBox(0.45, 0.06, 2.2, matDarkWood, 13.0, 0.44, -7.8, { cast: true });
  addBox(0.38, 0.42, 0.08, matDarkWood, 13.0, 0.21, -7.0);
  addBox(0.38, 0.42, 0.08, matDarkWood, 13.0, 0.21, -8.6);
  addPottedPalm(12.9, 0, -15.4, 1.25, matStonePot);
  addIndoorTree(12.8, 0, -6.0, 0.88, matStonePot);

  addBox(0.10, 2.48, 3.88, matPatinaSteel, 13.95, 2.15, -11.9, { cast: true });
  addBox(0.12, 2.38, 3.78, matBlackSteel, 13.94, 2.15, -11.9, { cast: true });
  addBox(0.06, 2.18, 3.54, matPatinaSteel, 13.90, 2.15, -11.9);
  [[-1.84, 1.14], [1.84, 1.14], [-1.84, -1.14], [1.84, -1.14]].forEach(([bz, by]) => {
    const bolt = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.04, 10), matBrushedAlu);
    bolt.rotation.z = Math.PI / 2; bolt.position.set(13.87, 2.15 + by, -11.9 + bz); scene.add(bolt);
  });
  [-9.8, -11.9, -14.0].forEach((sz) => {
    addBox(0.16, 0.26, 0.14, matBlackSteel, 13.90, 3.56, sz);
    const glow = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.06, 0.10), matWarmBulb); glow.position.set(13.88, 3.41, sz); scene.add(glow);
  });
  addBox(0.48, 0.30, 16.0, matPatinaSteel, 10.2, 3.76, -12.0);

  // --- SUPPORT 3 : ORDINATEUR 42" SUR BUREAU MEZZANINE (#station-4 Manifeste CAO) ---
  const deskY = MEZZ_Y + 0.80;
  addBox(1.36, 0.08, 3.9, matDarkWood, 9.62, MEZZ_Y + 0.76, -15.5, { cast: true });
  addBox(0.08, 0.74, 1.12, matBlackSteel, 9.62, MEZZ_Y + 0.37, -13.75);
  addBox(0.08, 0.74, 1.12, matBlackSteel, 9.62, MEZZ_Y + 0.37, -17.25);
  addBox(0.56, 0.010, 1.55, matPillowCharcoal, 9.26, deskY + 0.005, -15.5);
  addBox(0.16, 0.022, 0.48, matBlackSteel, 9.24, deskY + 0.018, -15.52);
  addBox(0.12, 0.028, 0.07, matBlackSteel, 9.24, deskY + 0.020, -15.05);
  addBox(0.32, 0.022, 0.46, matBrushedAlu, 9.82, deskY + 0.011, -15.5, { cast: true });
  addBox(0.06, 0.62, 0.16, matBrushedAlu, 9.86, deskY + 0.32, -15.5, { cast: true });
  addBox(0.06, 1.22, 1.88, matBlackSteel, 9.76, 5.95, -15.5, { cast: true });
  addBox(0.02, 0.014, 0.06, matBlueLeather, 9.725, 5.38, -15.5);

  const planRoll = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.88, 12), matPillowLinen); planRoll.rotation.x = Math.PI / 2; planRoll.position.set(9.78, deskY + 0.05, -14.1); scene.add(planRoll);
  addBox(0.20, 0.03, 0.20, matBlackSteel, 9.65, deskY + 0.015, -16.85);
  addBox(0.035, 0.66, 0.035, matBlackSteel, 9.65, deskY + 0.34, -16.85, { rz: 0.22 });
  const deskBulb = new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 8), matWarmBulb); deskBulb.position.set(9.45, deskY + 0.62, -16.85); scene.add(deskBulb);
  addBlueMidCenturyChair(8.62, MEZZ_Y, -16.90, 1.15);
  addBox(0.48, 1.45, 4.2, matBlackSteel, 13.65, MEZZ_Y + 0.725, -17.0);
  addFramedArtwork(13.92, MEZZ_Y + 2.5, -14.4, 1.75, 2.35, -Math.PI / 2, 1);
  addFramedArtwork(13.92, MEZZ_Y + 2.5, -18.8, 1.75, 2.35, -Math.PI / 2, 2);
  addPottedPalm(12.2, MEZZ_Y, -12.0, 1.08, matStonePot);

  // --- SUPPORT 4 : CHEVALET SALON VELOURS BLEU (#station-3 Tsunami) ---
  const DAIS_Y = 0.42;
  addBox(8.4, DAIS_Y, 13.6, matMezzConcrete, -9.8, DAIS_Y * 0.5, -21.8, { tile: 4.0, cast: true, recv: true });
  addBox(0.06, 0.04, 13.6, matBlackSteel, -5.62, DAIS_Y - 0.01, -21.8);
  const rug1 = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 3.2), new THREE.MeshStandardMaterial({ map: createKilimRugTexture('indigo'), normalMap: fabricNor, roughness: 0.94 }));
  rug1.rotation.x = -Math.PI / 2; rug1.position.set(-7.6, 0.018, -12.2); rug1.receiveShadow = true; scene.add(rug1);
  const rug2 = new THREE.Mesh(new THREE.PlaneGeometry(5.6, 4.4), new THREE.MeshStandardMaterial({ map: createKilimRugTexture('warm'), normalMap: fabricNor, roughness: 0.94 }));
  rug2.rotation.x = -Math.PI / 2; rug2.position.set(-9.6, DAIS_Y + 0.018, -22.2); rug2.receiveShadow = true; scene.add(rug2);

  addBlueVelvetSofa(-8.6, 0.0, -13.5, 0.15, 2);
  addBlueVelvetSofa(-9.8, DAIS_Y, -24.4, 0.0, 3);
  addBlueVelvetSofa(-12.3, DAIS_Y, -21.2, Math.PI / 2, 2);

  const easelGroup = new THREE.Group(); easelGroup.position.set(-10.1, DAIS_Y, -19.8); easelGroup.rotation.y = 0.58;
  const eFrame = new THREE.Mesh(new THREE.BoxGeometry(2.74, 1.60, 0.08), matBlackSteel); eFrame.position.set(0, 1.56, 0); eFrame.castShadow = true; easelGroup.add(eFrame);
  const eBack = new THREE.Mesh(new THREE.BoxGeometry(2.58, 1.46, 0.05), matArchivalPaper); eBack.position.set(0, 1.56, 0.025); easelGroup.add(eBack);
  [-1.08, 1.08].forEach((lx) => {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.07, 1.60, 0.07), matBlackSteel); leg.position.set(lx, 0.80, 0); leg.castShadow = true; easelGroup.add(leg);
    const foot = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.04, 0.68), matBlackSteel); foot.position.set(lx, 0.02, 0); easelGroup.add(foot);
  });
  const eLamp = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.045, 0.18), matBlackSteel); eLamp.position.set(0, 2.46, 0.12); easelGroup.add(eLamp);
  const eBulb = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.02, 0.05), matWarmBulb); eBulb.position.set(0, 2.435, 0.16); easelGroup.add(eBulb);
  scene.add(easelGroup);

  // Table basse travertin & livres d'art dans le salon velours #2F00FF
  addBox(1.55, 0.28, 0.92, matConcreteStruct, -9.4, DAIS_Y + 0.14, -22.2, { tile: 2.2, cast: true });
  addBox(0.34, 0.05, 0.26, matBlueVelvet, -9.65, DAIS_Y + 0.305, -22.25, { ry: 0.14 });
  addBox(0.32, 0.04, 0.24, matArchivalPaper, -9.12, DAIS_Y + 0.30, -22.15, { ry: -0.22 });

  addBox(2.0, 0.16, 0.56, matWarmWalnut, -6.5, 0.14, -14.8, { cast: true });
  addBox(0.36, 0.10, 0.28, matBlueVelvet, -6.9, 0.27, -14.8);
  addBox(0.36, 0.12, 0.28, matPillowCharcoal, -6.1, 0.28, -14.8);
  addPottedPalm(-12.9, DAIS_Y, -16.4, 1.38, matTerracotta);
  addPottedPalm(-12.9, DAIS_Y, -25.4, 1.28, matTerracotta);
  addIndoorTree(-12.6, 0, -10.5, 1.15, matStonePot);

  // --- SUPPORT 5 : GRAND TABLEAU MURAL GALERIE NORD (#station-2 Voyages) ---
  addBox(5.16, 3.16, 0.16, matBlackSteel, 0.0, 2.22, -33.94, { cast: true });
  addBox(4.86, 2.90, 0.08, matArchivalPaper, 0.0, 2.22, -33.89);
  [-1.6, 0.0, 1.6].forEach((gx) => {
    addBox(0.44, 0.05, 0.24, matBlackSteel, gx, 3.88, -33.76);
    const gBulb = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.025, 0.06), matWarmBulb); gBulb.position.set(gx, 3.845, -33.70); scene.add(gBulb);
  });
  addFramedArtwork(-4.65, 2.22, -33.92, 1.85, 2.35, 0, 1);
  addFramedArtwork( 4.65, 2.22, -33.92, 1.85, 2.35, 0, 2);
  addBox(2.8, 0.14, 0.72, matBlueVelvet, 0.0, 0.45, -30.5, { cast: true });
  addBox(0.08, 0.40, 0.62, matBlackSteel, -1.15, 0.20, -30.5);
  addBox(0.08, 0.40, 0.62, matBlackSteel,  1.15, 0.20, -30.5);
  addBox(0.70, 1.05, 0.70, matConcreteStruct, -4.4, 0.525, -30.4, { cast: true });
  addBox(0.70, 1.05, 0.70, matConcreteStruct,  4.4, 0.525, -30.4, { cast: true });
  addBox(0.32, 0.44, 0.24, matBlackSteel, -4.4, 1.27, -30.4, { ry: 0.35 });
  addBox(0.28, 0.28, 0.28, matBlueVelvet,  4.4, 1.19, -30.4, { ry: 0.55 });

  // --- SUPPORT 6 : CONSOLE NOYER + PUPITRE CARTE DE VISITE (#station-6 Contact) ---
  addFramedArtwork(-2.6, MEZZ_Y + 2.45, -33.92, 2.3, 2.8, 0, 1);
  addFramedArtwork( 2.6, MEZZ_Y + 2.45, -33.92, 2.3, 2.8, 0, 2);
  addBlueMidCenturyChair(-3.4, MEZZ_Y, -28.6, 0.45);
  addBlueMidCenturyChair( 3.4, MEZZ_Y, -28.6, -0.45);
  addPottedPalm(-4.6, MEZZ_Y, -26.2, 1.08, matTerracotta);

  addBox(2.4, 0.07, 0.90, matWarmWalnut, 0.0, MEZZ_Y + 0.78, -26.35, { cast: true });
  addBox(0.06, 0.76, 0.78, matBlackSteel, -1.06, MEZZ_Y + 0.38, -26.35);
  addBox(0.06, 0.76, 0.78, matBlackSteel,  1.06, MEZZ_Y + 0.38, -26.35);
  addBox(1.62, 1.00, 0.035, matBlackSteel, 0.0, 5.66, -26.36, { order: 'YXZ', ry: Math.PI, rx: -0.34, cast: true });
  addBox(1.64, 0.025, 0.07, matBrass, 0.0, 5.21, -26.52);
  const brassPen = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.22, 8), matBrass);
  brassPen.rotation.z = Math.PI / 2; brassPen.rotation.y = 0.28; brassPen.position.set(0.95, MEZZ_Y + 0.822, -26.42); scene.add(brassPen);
  addBox(0.16, 0.04, 0.10, matBlueLeather, -0.95, MEZZ_Y + 0.835, -26.42, { ry: -0.18 });

  // Ombres de contact ancrant tout le mobilier majeur (Ch. 07 : zéro effet flottant même sans shadow map)
  addContactShadow(-0.35, 0.016, -5.8, 2.55, 6.20);
  addContactShadow(1.12, 0.016, -5.8, 0.92, 4.95);
  addContactShadow(8.6, 0, -3.4, 1.35, 3.65);
  addContactShadow(-4.1, 0, -8.6, 0.85, 0.85);
  addContactShadow(10.3, 0, -13.9, 1.10, 1.10);
  addContactShadow(13.0, 0, -7.8, 0.95, 2.55);
  addContactShadow(9.62, MEZZ_Y, -15.5, 1.80, 4.35);
  addContactShadow(-10.1, DAIS_Y + 0.016, -19.8, 2.85, 1.15, 0.58);
  addContactShadow(-9.4, DAIS_Y + 0.016, -22.2, 1.98, 1.32);
  addContactShadow(-6.5, 0, -14.8, 2.35, 0.92);
  addContactShadow(0.0, 0, -30.5, 3.25, 1.15);
  addContactShadow(-4.4, 0, -30.4, 1.08, 1.08);
  addContactShadow(4.4, 0, -30.4, 1.08, 1.08);
  addContactShadow(0.0, MEZZ_Y, -26.35, 2.85, 1.35);

  // Compilation des InstancedMesh (boîtes uniformes, feuillages, ombres de contact -> ~85 draw calls)
  const unitBoxGeo = new THREE.BoxGeometry(1, 1, 1);
  boxBatches.forEach((bucket) => {
    const count = bucket.items.length;
    if (!count) return;
    const im = new THREE.InstancedMesh(unitBoxGeo, bucket.mat, count);
    im.castShadow = bucket.cast && !isLowEnd;
    im.receiveShadow = bucket.recv && !isLowEnd;
    for (let i = 0; i < count; i++) {
      const it = bucket.items[i];
      _dummy.position.set(it.x, it.y, it.z);
      _dummy.rotation.order = it.order || 'XYZ';
      _dummy.rotation.set(it.rx, it.ry, it.rz);
      _dummy.scale.set(it.w, it.h, it.d);
      _dummy.updateMatrix();
      im.setMatrixAt(i, _dummy.matrix);
    }
    im.instanceMatrix.needsUpdate = true;
    scene.add(im);
  });

  if (contactShadowEntries.length) {
    const csGeo = new THREE.PlaneGeometry(1, 1);
    csGeo.rotateX(-Math.PI / 2);
    const csMesh = new THREE.InstancedMesh(csGeo, matContactShadow, contactShadowEntries.length);
    for (let i = 0; i < contactShadowEntries.length; i++) {
      const e = contactShadowEntries[i];
      _dummy.position.set(e.x, e.y, e.z);
      _dummy.rotation.order = 'YXZ';
      _dummy.rotation.set(0, e.ry || 0, 0);
      _dummy.scale.set(e.w, 1, e.d);
      _dummy.updateMatrix();
      csMesh.setMatrixAt(i, _dummy.matrix);
    }
    csMesh.instanceMatrix.needsUpdate = true;
    scene.add(csMesh);
  }

  if (ficusCardEntries.length) {
    const fGeo = new THREE.PlaneGeometry(1, 1);
    const fMesh = new THREE.InstancedMesh(fGeo, matFicusBranch, ficusCardEntries.length);
    fMesh.castShadow = !isLowEnd;
    for (let i = 0; i < ficusCardEntries.length; i++) {
      const e = ficusCardEntries[i];
      _dummy.position.set(e.x, e.y, e.z);
      _dummy.rotation.order = 'XYZ';
      _dummy.rotation.set(e.rx, e.ry, e.rz);
      _dummy.scale.set(e.sx, e.sy, 1);
      _dummy.updateMatrix();
      fMesh.setMatrixAt(i, _dummy.matrix);
    }
    fMesh.instanceMatrix.needsUpdate = true;
    scene.add(fMesh);
  }

  if (palmFrondEntries.length) {
    const pGeo = new THREE.PlaneGeometry(1, 1);
    const pMesh = new THREE.InstancedMesh(pGeo, matPalmFrond, palmFrondEntries.length);
    pMesh.castShadow = !isLowEnd;
    for (let i = 0; i < palmFrondEntries.length; i++) {
      const e = palmFrondEntries[i];
      _dummy.position.set(e.x, e.y, e.z);
      _dummy.rotation.order = 'XYZ';
      _dummy.rotation.set(e.rx, e.ry, e.rz);
      _dummy.scale.set(e.sx, e.sy, 1);
      _dummy.updateMatrix();
      pMesh.setMatrixAt(i, _dummy.matrix);
    }
    pMesh.instanceMatrix.needsUpdate = true;
    scene.add(pMesh);
  }

  // Éclairage cinéma adaptatif (Ch. 07 + Ch. 10 : budget lumières réduit sur appareils modestes)
  scene.add(new THREE.HemisphereLight(0xe4ecf5, 0x453b31, isLowEnd ? 0.78 : 0.60));
  const keyLight = new THREE.DirectionalLight(0xfff7ec, isLowEnd ? 2.10 : 2.30);
  keyLight.position.set(-16.0, 22.0, -4.0); keyLight.target.position.set(2.0, 0.0, -14.0); scene.add(keyLight.target);
  if (!isLowEnd) {
    keyLight.castShadow = true;
    const shadowSize = window.innerWidth <= 768 ? 512 : 2048;
    keyLight.shadow.mapSize.set(shadowSize, shadowSize);
    keyLight.shadow.camera.near = 4; keyLight.shadow.camera.far = 60;
    keyLight.shadow.camera.left = -22; keyLight.shadow.camera.right = 22;
    keyLight.shadow.camera.top = 24; keyLight.shadow.camera.bottom = -24;
    keyLight.shadow.bias = -0.0005; keyLight.shadow.normalBias = 0.025;
  }
  scene.add(keyLight);

  const warmLights = isLowEnd
    ? [
        { pos: [-0.35, 3.15, -5.8], color: 0xffac58, intensity: 24, dist: 22 }
      ]
    : [
        { pos: [-0.35, 3.15, -5.8],  color: 0xffac58, intensity: 22, dist: 16 },
        { pos: [12.0,  2.65, -11.9], color: 0xff9a3e, intensity: 16, dist: 14 },
        { pos: [ 8.8,  7.10, -15.5], color: 0xffa852, intensity: 16, dist: 15 },
        { pos: [-8.2,  3.15, -20.5], color: 0xffa44e, intensity: 16, dist: 16 },
        { pos: [ 0.0,  3.45, -30.5], color: 0xffe0b4, intensity: 16, dist: 16 }
      ];
  warmLights.forEach((wl) => {
    const pt = new THREE.PointLight(wl.color, wl.intensity, wl.dist, 1.75);
    pt.position.set(...wl.pos); scene.add(pt);
  });

  // Plans de raycasting WebGL invisibles (alignés au millimètre sur chaque CSS3DObject)
  // pour garantir 100 % d'interactivité sur tous les boutons/liens/inputs sur tous les navigateurs
  const hitPlanes = [];
  const hitMat = new THREE.MeshBasicMaterial({ visible: false, side: THREE.FrontSide });
  SURFACE_SPECS.forEach((spec) => {
    const worldH = spec.worldW * (spec.cssH / spec.cssW);
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(spec.worldW, worldH), hitMat);
    mesh.position.set(spec.pos[0], spec.pos[1], spec.pos[2]);
    mesh.rotation.order = spec.order || 'YXZ';
    mesh.rotation.set(spec.rot[0], spec.rot[1], spec.rot[2]);
    mesh.userData.specIndex = spec.index;
    scene.add(mesh);
    hitPlanes.push({ spec, mesh });
  });

  return { scene, camera, pmrem, hitPlanes };
}

// ============================================================================
// ORCHESTRATEUR DUAL-PASS (WebGL + CSS3DRenderer) & MODE parcours.html
// ============================================================================
document.addEventListener('DOMContentLoaded', () => {
  const canvas = document.getElementById('warehouseCanvas');
  if (!canvas) return;

  const isParcoursSubpage = document.body.classList.contains('parcours-warehouse');
  const stageEl = document.getElementById('stage');
  const stations = Array.from(document.querySelectorAll('.station'));
  if (!isParcoursSubpage && !stations.length) return;

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let renderer = null;
  let threeCtx = null;

  const isCompactUI = () => window.innerWidth <= SPATIAL_BREAKPOINT;
  const isPortrait = () => (window.innerWidth / Math.max(1, window.innerHeight)) < 0.85;
  const getPortraitStrength = () => clamp((1.12 - window.innerWidth / Math.max(1, window.innerHeight)) / 0.66, 0, 1);
  const computeResponsiveFov = () => {
    const aspect = window.innerWidth / Math.max(1, window.innerHeight);
    return aspect >= 1.1 ? 50 : clamp(50 + (1.1 - aspect) * 28, 50, 68);
  };
  const getActiveCssScale = () => (isPortrait() ? CSS_SCALE_PORTRAIT : CSS_SCALE_DESKTOP);
  const getSpecCssSize = (spec) => (isPortrait() ? { w: spec.pW, h: spec.pH } : { w: spec.cssW, h: spec.cssH });

  // Mode 3D intégral actif sur PC ET mobile dès que WebGL est prêt (zéro fallback 2D sur téléphone !)
  const isSpatialDesktop = () => !isParcoursSubpage && !!threeCtx;
  const getLang = () => (document.documentElement.lang === 'en' ? 'en' : 'fr');

  let targetT = 0;
  let curT = 0;
  let currentIndex = 0;
  let isOverview = false;
  let curHeadScale = 0.54;

  // Détection automatique des appareils peu puissants (Ch. 10 & 11 du guide)
  const lowCores = typeof navigator.hardwareConcurrency === 'number' && navigator.hardwareConcurrency <= 4;
  const lowMem = typeof navigator.deviceMemory === 'number' && navigator.deviceMemory <= 4;
  const isLowEnd = !!(reducedMotion || lowMem || (isCompactUI() && lowCores));

  const getMaxDpr = () => (isLowEnd ? 1.0 : (isCompactUI() ? 1.35 : 2));

  if (!hasWebGL()) {
    document.body.classList.add('no-webgl');
    canvas.style.display = 'none';
  } else {
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        antialias: !(isLowEnd && isCompactUI()),
        alpha: false,
        powerPreference: isLowEnd ? 'low-power' : 'high-performance'
      });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, getMaxDpr()));
      renderer.setSize(window.innerWidth, window.innerHeight, false);
      // AgX Tone Mapping (Ch. 07) : préserve le vrai bleu électrique #2F00FF et les bétons chauds
      renderer.toneMapping = THREE.AgXToneMapping !== undefined ? THREE.AgXToneMapping : THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.08;
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      if (!isLowEnd) {
        renderer.shadowMap.enabled = true;
        renderer.shadowMap.type = THREE.PCFSoftShadowMap;
        // Architecture & lumières statiques -> shadow map calculée une fois, zéro coût par frame
        renderer.shadowMap.autoUpdate = false;
        renderer.shadowMap.needsUpdate = true;
      } else {
        renderer.shadowMap.enabled = false;
      }

      threeCtx = buildWarehouseHome(canvas, renderer, { isLowEnd });
      threeCtx.camera.fov = computeResponsiveFov();
      threeCtx.camera.updateProjectionMatrix();
      if (!isLowEnd) {
        setTimeout(() => { if (renderer) renderer.shadowMap.needsUpdate = true; }, 750);
      }
      document.body.classList.add('warehouse-webgl-ready');

      canvas.addEventListener('webglcontextlost', (e) => {
        e.preventDefault();
        isTabVisible = false;
      });
      canvas.addEventListener('webglcontextrestored', () => {
        isTabVisible = !document.hidden;
        lastTime = performance.now();
        if (renderer && !isLowEnd) renderer.shadowMap.needsUpdate = true;
      });
    } catch (err) {
      console.warn('[Warehouse3D] WebGL fallback:', err);
      document.body.classList.add('no-webgl');
      canvas.style.display = 'none';
    }
  }

  const pointer = { x: 0, y: 0 };
  const curPtr = { x: 0, y: 0 };
  const raycaster = new THREE.Raycaster();
  const rayNdc = new THREE.Vector2();

  function getLocalBoxInSurface(ctrl, surfaceEl) {
    let x = 0, y = 0, node = ctrl;
    while (node && node !== surfaceEl) {
      x += node.offsetLeft - node.scrollLeft;
      y += node.offsetTop - node.scrollTop;
      node = node.offsetParent;
    }
    return { x, y, w: ctrl.offsetWidth, h: ctrl.offsetHeight };
  }

  function raycastSurfaceControl(clientX, clientY) {
    if (!isSpatialDesktop() || isOverview || !threeCtx || !threeCtx.hitPlanes) return null;
    const focused = cssSurfaces.find((s) => s.spec.index === currentIndex && s.obj.visible);
    if (!focused) return null;
    const hitEntry = threeCtx.hitPlanes.find((h) => h.spec.index === currentIndex);
    if (!hitEntry) return null;

    rayNdc.x = (clientX / window.innerWidth) * 2 - 1;
    rayNdc.y = -(clientY / window.innerHeight) * 2 + 1;
    raycaster.setFromCamera(rayNdc, threeCtx.camera);
    const hits = raycaster.intersectObject(hitEntry.mesh, false);
    if (!hits.length || !hits[0].uv) return null;

    const sz = getSpecCssSize(focused.spec);
    const lx = hits[0].uv.x * sz.w;
    const ly = (1 - hits[0].uv.y) * sz.h;

    const controls = focused.el.querySelectorAll('a, button, input, textarea, [role="button"], .v-card');
    let best = null;
    let bestArea = Infinity;
    for (let i = 0; i < controls.length; i++) {
      const ctrl = controls[i];
      if (ctrl.disabled) continue;
      const box = getLocalBoxInSurface(ctrl, focused.el);
      if (box.w <= 0 || box.h <= 0) continue;
      const pad = 4;
      if (lx >= box.x - pad && lx <= box.x + box.w + pad && ly >= box.y - pad && ly <= box.y + box.h + pad) {
        const area = box.w * box.h;
        if (area < bestArea) {
          bestArea = area;
          best = ctrl;
        }
      }
    }
    return best;
  }

  window.addEventListener(
    'pointermove',
    (e) => {
      if (e.pointerType === 'touch') return;
      pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.y = (e.clientY / window.innerHeight) * 2 - 1;
      const tEl = e.target;
      const nativeInteractive = !!(tEl && tEl.closest && tEl.closest('a, button, input, textarea, [role="button"], .wh-dock, .floating-hud'));
      const rayCtrl = nativeInteractive ? null : raycastSurfaceControl(e.clientX, e.clientY);
      document.body.classList.toggle('wh-ray-pointer', !!rayCtrl && rayCtrl.tagName !== 'INPUT' && rayCtrl.tagName !== 'TEXTAREA');
      document.body.classList.toggle('wh-ray-text', !!rayCtrl && (rayCtrl.tagName === 'INPUT' || rayCtrl.tagName === 'TEXTAREA'));
    },
    { passive: true }
  );

  // Pont de clic 3D infaillible : si le hit-test CSS3D natif d'un navigateur manque un bouton/lien
  // sur une surface inclinée (ex: feuille sur la table, tableau Voyages), le Raycaster WebGL exact prend le relais !
  window.addEventListener('click', (e) => {
    if (!isSpatialDesktop() || isOverview || !e.isTrusted) return;
    if (e.target && e.target.closest && e.target.closest('.floating-hud, .wh-dock, .wh-overview, a, button, input, textarea, [role="button"]')) {
      return;
    }
    const rayCtrl = raycastSurfaceControl(e.clientX, e.clientY);
    if (rayCtrl) {
      if (rayCtrl.tagName === 'INPUT' || rayCtrl.tagName === 'TEXTAREA') {
        rayCtrl.focus();
      } else {
        rayCtrl.click();
      }
      return;
    }
    // Depuis le Hall (t < 10), cliquer un objet 3D visible au loin fait voler la caméra dessus
    if (currentIndex === 0 && threeCtx && threeCtx.hitPlanes) {
      rayNdc.x = (e.clientX / window.innerWidth) * 2 - 1;
      rayNdc.y = -(e.clientY / window.innerHeight) * 2 + 1;
      raycaster.setFromCamera(rayNdc, threeCtx.camera);
      const visibleMeshes = threeCtx.hitPlanes
        .filter((h) => h.spec.index === 1 || h.spec.index === 5)
        .map((h) => h.mesh);
      const farHits = raycaster.intersectObjects(visibleMeshes, false);
      if (farHits.length) {
        goToRoom(farHits[0].object.userData.specIndex);
      }
    }
  });

  const pathPos = new THREE.Vector3();
  const pathLook = new THREE.Vector3();
  const curCamPos = new THREE.Vector3(...(isParcoursSubpage ? PARCOURS_KEYFRAMES[0].pos : CAM_KEYFRAMES[0].pos));
  const curCamLook = new THREE.Vector3(...(isParcoursSubpage ? PARCOURS_KEYFRAMES[0].look : CAM_KEYFRAMES[0].look));
  const rightVec = new THREE.Vector3();
  const forwardVec = new THREE.Vector3();
  const upVec = new THREE.Vector3(0, 1, 0);
  const finalLook = new THREE.Vector3();

  let lastTime = 0;
  let isTabVisible = !document.hidden;
  document.addEventListener('visibilitychange', () => {
    isTabVisible = !document.hidden;
    if (isTabVisible) lastTime = performance.now();
  });

  // --------------------------------------------------------------------------
  // MODE PAGE SECONDAIRE : parcours.html
  // --------------------------------------------------------------------------
  if (isParcoursSubpage) {
    function tickParcours(now) {
      requestAnimationFrame(tickParcours);
      if (!isTabVisible || !renderer || !threeCtx) return;
      const dt = lastTime ? Math.min((now - lastTime) / 1000, 0.08) : 0.016;
      lastTime = now;
      curPtr.x = damp(curPtr.x, pointer.x, 4.5, dt);
      curPtr.y = damp(curPtr.y, pointer.y, 4.5, dt);

      const maxDoc = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const scrollT = clamp((window.scrollY / maxDoc) * 100, 0, 100);
      curT = damp(curT, scrollT, 6.0, dt);

      sampleKeyframes(PARCOURS_KEYFRAMES, curT, pathPos, pathLook);
      curCamPos.x = damp(curCamPos.x, pathPos.x, 5.5, dt);
      curCamPos.y = damp(curCamPos.y, pathPos.y, 5.5, dt);
      curCamPos.z = damp(curCamPos.z, pathPos.z, 5.5, dt);
      curCamLook.x = damp(curCamLook.x, pathLook.x, 5.5, dt);
      curCamLook.y = damp(curCamLook.y, pathLook.y, 5.5, dt);
      curCamLook.z = damp(curCamLook.z, pathLook.z, 5.5, dt);

      const headX = reducedMotion ? 0 : curPtr.x * 0.48;
      const headY = reducedMotion ? 0 : -curPtr.y * 0.28;
      forwardVec.subVectors(curCamLook, curCamPos).normalize();
      rightVec.crossVectors(forwardVec, upVec).normalize();
      threeCtx.camera.position.copy(curCamPos).addScaledVector(rightVec, headX * 0.35);
      threeCtx.camera.position.y += headY * 0.18;
      finalLook.copy(curCamLook).addScaledVector(rightVec, headX * 0.85).addScaledVector(upVec, headY * 0.55);
      threeCtx.camera.lookAt(finalLook);
      renderer.render(threeCtx.scene, threeCtx.camera);
    }

    window.addEventListener('resize', () => {
      if (!renderer || !threeCtx) return;
      const w = window.innerWidth, h = window.innerHeight;
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, w <= SPATIAL_BREAKPOINT ? 1.5 : 2));
      renderer.setSize(w, h, false);
      threeCtx.camera.aspect = w / h; threeCtx.camera.updateProjectionMatrix();
    }, { passive: true });
    requestAnimationFrame(tickParcours);
    return;
  }

  // --------------------------------------------------------------------------
  // MOTEUR CSS3D WORLD-SPACE — INTERACTIVITÉ 100 % FIABLE
  // --------------------------------------------------------------------------
  const cssScene = new THREE.Scene();
  const cssCamera = new THREE.PerspectiveCamera(computeResponsiveFov(), window.innerWidth / window.innerHeight, 0.1 * CSS_SCALE_DESKTOP, 120 * CSS_SCALE_DESKTOP);
  const cssRenderer = new CSS3DRenderer();
  cssRenderer.setSize(window.innerWidth, window.innerHeight);
  cssRenderer.domElement.id = 'warehouseCss3d';
  cssRenderer.domElement.className = 'wh-css3d-layer';
  cssRenderer.domElement.style.overflow = 'clip';
  cssRenderer.domElement.addEventListener('scroll', () => {
    cssRenderer.domElement.scrollTop = 0;
    cssRenderer.domElement.scrollLeft = 0;
  });
  cssRenderer.domElement.querySelectorAll('div').forEach((d) => {
    d.style.pointerEvents = 'none';
  });
  document.body.insertBefore(cssRenderer.domElement, stageEl);

  const cssSurfaces = [];
  let css3dMounted = false;

  function applyCssSurfaceSizes() {
    const scale3d = getActiveCssScale();
    const portrait = isPortrait();
    document.body.classList.toggle('wh-portrait-3d', portrait && css3dMounted);
    cssSurfaces.forEach(({ spec, el, obj }) => {
      const sz = getSpecCssSize(spec);
      el.style.width = `${sz.w}px`;
      el.style.height = `${sz.h}px`;
      const s = (spec.worldW * scale3d) / sz.w;
      obj.scale.set(s, s, s);
      obj.position.set(spec.pos[0] * scale3d, spec.pos[1] * scale3d, spec.pos[2] * scale3d);
    });
  }

  function syncCss3dMount() {
    const wantCss3d = isSpatialDesktop() && !!threeCtx;
    document.documentElement.classList.toggle('warehouse-html-lock', wantCss3d);
    document.body.classList.toggle('warehouse-mode', wantCss3d);
    document.body.classList.toggle('warehouse-css3d-active', wantCss3d);
    document.body.classList.toggle('wh-portrait-3d', wantCss3d && isPortrait());

    if (wantCss3d && !css3dMounted) {
      cssSurfaces.length = 0;
      while (cssScene.children.length) cssScene.remove(cssScene.children[0]);

      const scale3d = getActiveCssScale();
      SURFACE_SPECS.forEach((spec) => {
        const el = document.getElementById(spec.id);
        if (!el) return;

        const sz = getSpecCssSize(spec);
        el.classList.add('wh-css3d-surface', `wh-surface-${spec.kind}`, 'aw-visible');
        el.style.width = `${sz.w}px`;
        el.style.height = `${sz.h}px`;
        el.style.userSelect = 'auto';

        const obj = new CSS3DObject(el);
        const s = (spec.worldW * scale3d) / sz.w;
        obj.scale.set(s, s, s);
        obj.position.set(spec.pos[0] * scale3d, spec.pos[1] * scale3d, spec.pos[2] * scale3d);
        obj.rotation.order = spec.order || 'YXZ';
        obj.rotation.set(spec.rot[0], spec.rot[1], spec.rot[2]);
        cssScene.add(obj);

        el.addEventListener('click', (e) => {
          if (!isSpatialDesktop() || isOverview) return;
          if (currentIndex !== spec.index && !e.target.closest('a, button, input, textarea, [role="button"]')) {
            goToRoom(spec.index);
          }
        });

        cssSurfaces.push({ spec, el, obj });
      });

      css3dMounted = true;
    } else if (wantCss3d && css3dMounted) {
      applyCssSurfaceSizes();
    } else if (!wantCss3d && css3dMounted) {
      cssSurfaces.forEach(({ el, obj, spec }) => {
        cssScene.remove(obj);
        el.classList.remove('wh-css3d-surface', `wh-surface-${spec.kind}`, 'is-focused-object');
        el.style.width = ''; el.style.height = ''; el.style.transform = '';
        el.style.opacity = ''; el.style.visibility = ''; el.style.pointerEvents = '';
        el.style.position = ''; el.style.userSelect = ''; el.style.display = '';
        if (stageEl) stageEl.appendChild(el);
      });
      cssSurfaces.length = 0;
      css3dMounted = false;

      const st0 = document.getElementById('station-0');
      if (st0) { st0.style.opacity = ''; st0.style.visibility = ''; st0.style.pointerEvents = ''; st0.style.transform = ''; }
    }
  }

  // --------------------------------------------------------------------------
  // DOCK SPATIAL + VUE [atelier] (DA harmonisée [ ... ], zéro info d'axe)
  // --------------------------------------------------------------------------
  const dock = document.createElement('nav');
  dock.className = 'wh-dock';
  dock.setAttribute('aria-label', 'Navigation spatiale de l’atelier');
  dock.innerHTML = `
    <button type="button" class="wh-step-btn" id="whPrevBtn" aria-label="Zone précédente">←</button>
    <span class="wh-depth-readout" id="whAxisReadout">hall · 1/7</span>
    <div class="wh-dock-nav" id="whDockNav"></div>
    <button type="button" class="wh-step-btn" id="whNextBtn" aria-label="Zone suivante">→</button>
  `;
  document.body.appendChild(dock);

  const dockNav = document.getElementById('whDockNav');
  const prevBtn = document.getElementById('whPrevBtn');
  const nextBtn = document.getElementById('whNextBtn');
  const axisReadout = document.getElementById('whAxisReadout');

  const overview = document.createElement('div');
  overview.className = 'wh-overview';
  overview.id = 'whOverview';
  overview.setAttribute('role', 'dialog');
  overview.setAttribute('aria-modal', 'true');
  overview.setAttribute('aria-hidden', 'true');
  overview.innerHTML = `
    <div class="wh-overview-head">
      <h2 class="wh-overview-title" id="whOverviewTitle">Plan du Warehouse Home</h2>
      <span class="wh-overview-hint" id="whOverviewHint">Cliquer un objet du loft pour y voler en 3D · Échap pour fermer</span>
    </div>
    <div class="wh-overview-grid" id="whOverviewGrid"></div>
  `;
  document.body.appendChild(overview);

  const overviewGrid = document.getElementById('whOverviewGrid');
  const atelierBtn = document.getElementById('hudAtelierBtn');

  function renderSpatialUI() {
    const en = getLang() === 'en';
    const titleEl = document.getElementById('whOverviewTitle');
    const hintEl = document.getElementById('whOverviewHint');
    if (titleEl) titleEl.textContent = en ? 'Warehouse Home Floorplan' : 'Plan du Warehouse Home';
    if (hintEl) hintEl.textContent = en ? 'Click an object in the loft to fly up to it · Esc to close' : 'Cliquer un objet du loft pour y voler en 3D · Échap pour fermer';
    if (atelierBtn) atelierBtn.textContent = isOverview ? (en ? 'close' : 'fermer') : (en ? 'studio' : 'atelier');

    dockNav.innerHTML = ROOMS.map((r) => `
      <button type="button" class="wh-bay-btn${r.index === currentIndex ? ' is-active' : ''}" data-wh-goto="${r.index}">${en ? r.labelEn : r.labelFr}</button>
    `).join('');

    overviewGrid.innerHTML = ROOMS.map((r) => `
      <button type="button" class="wh-room-card${r.index === currentIndex ? ' is-current' : ''}" data-wh-enter="${r.index}">
        <div class="wh-room-card-top">
          <span class="wh-room-code">${r.code}</span>
        </div>
        <div class="wh-room-card-body">
          <div class="wh-room-card-name">${en ? r.titleEn : r.titleFr}</div>
          <p class="wh-room-card-desc">${en ? r.descEn : r.descFr}</p>
        </div>
      </button>
    `).join('');

    syncDockState();
  }

  function syncDockState() {
    const en = getLang() === 'en';
    const room = ROOMS[currentIndex] || ROOMS[0];
    if (axisReadout) {
      const lbl = en ? room.labelEn : room.labelFr;
      axisReadout.textContent = `${lbl} · ${currentIndex + 1}/${ROOMS.length}`;
    }
    if (prevBtn) prevBtn.disabled = currentIndex <= 0;
    if (nextBtn) nextBtn.disabled = currentIndex >= ROOMS.length - 1;

    dockNav.querySelectorAll('.wh-bay-btn').forEach((btn) => {
      btn.classList.toggle('is-active', Number(btn.dataset.whGoto) === currentIndex);
    });
    overviewGrid.querySelectorAll('.wh-room-card').forEach((card) => {
      card.classList.toggle('is-current', Number(card.dataset.whEnter) === currentIndex);
    });
  }

  function setOverview(open) {
    isOverview = !!open;
    document.body.classList.toggle('warehouse-overview', isOverview);
    overview.setAttribute('aria-hidden', isOverview ? 'false' : 'true');
    const en = getLang() === 'en';
    if (atelierBtn) atelierBtn.textContent = isOverview ? (en ? 'close' : 'fermer') : (en ? 'studio' : 'atelier');
  }

  let wheelVel = 0;

  function goToRoom(idx, options = {}) {
    const clamped = clamp(idx, 0, ROOMS.length - 1);
    const room = ROOMS[clamped];
    if (isOverview) setOverview(false);

    if (isSpatialDesktop()) {
      wheelVel = 0;
      targetT = room.tSnap;
      if (options.immediate) curT = room.tSnap;
    } else {
      const el = document.getElementById(room.id);
      if (el) {
        const offset = clamped === 0 ? 0 : 62;
        const y = Math.max(0, el.getBoundingClientRect().top + window.scrollY - offset);
        window.scrollTo({ top: y, behavior: options.immediate ? 'auto' : 'smooth' });
      }
    }
  }

  function goToVoyagesSlide(ratio) {
    const vRoom = ROOMS[5];
    wheelVel = 0;
    targetT = lerp(vRoom.tStart, vRoom.tEnd, clamp(ratio, 0, 1));
  }

  window.WarehouseNav = {
    isSpatialActive: isSpatialDesktop,
    goTo: goToRoom,
    goToVoyagesSlide,
    toggleOverview: () => setOverview(!isOverview),
    getCurrentIndex: () => currentIndex,
    setT: (val) => {
      wheelVel = 0;
      targetT = clamp(Number(val) || 0, 0, MAX_T);
      curT = targetT;
    },
    getStats: () => ({
      drawCalls: renderer ? renderer.info.render.calls : 0,
      triangles: renderer ? renderer.info.render.triangles : 0,
      tier: isLowEnd ? 'low-end' : 'standard',
      toneMapping: renderer ? renderer.toneMapping : null
    })
  };

  const HASH_TO_ROOM = {
    '#hall': 0, '#station-0': 0,
    '#parcours': 1, '#station-5': 1,
    '#terrain': 2, '#station-cert': 2,
    '#manifeste': 3, '#station-4': 3,
    '#tsunami': 4, '#station-3': 4,
    '#voyages': 5, '#station-2': 5,
    '#contact': 6, '#station-6': 6
  };

  function applyHashRoom(immediate) {
    const h = (window.location.hash || '').toLowerCase();
    let idx = null;
    if (Object.prototype.hasOwnProperty.call(HASH_TO_ROOM, h)) {
      idx = HASH_TO_ROOM[h];
    } else if (immediate) {
      // Si retour depuis parcours.html / pages légales sans bfcache (ex: no-store ou mobile faible RAM),
      // restaure instantanément la pièce exacte d'où l'utilisateur venait.
      try {
        const ref = document.referrer ? new URL(document.referrer) : null;
        const fromSubpage = ref && ref.origin === window.location.origin && ref.pathname !== window.location.pathname;
        const saved = parseInt(sessionStorage.getItem('vvc_last_room'), 10);
        if (fromSubpage && !Number.isNaN(saved) && saved >= 0 && saved < ROOMS.length) {
          idx = saved;
        }
      } catch (_) {}
    }
    if (idx !== null) {
      goToRoom(idx, { immediate });
      if (immediate && threeCtx) {
        sampleKeyframes(CAM_KEYFRAMES, curT, curCamPos, curCamLook, getPortraitStrength());
        threeCtx.camera.position.copy(curCamPos);
        threeCtx.camera.lookAt(curCamLook);
        updateWorldState(curT, threeCtx.camera.position);
      }
    }
  }

  dock.addEventListener('click', (e) => {
    const bay = e.target.closest('[data-wh-goto]');
    if (bay) { goToRoom(Number(bay.dataset.whGoto)); return; }
    if (e.target.closest('#whPrevBtn')) { goToRoom(currentIndex - 1); return; }
    if (e.target.closest('#whNextBtn')) { goToRoom(currentIndex + 1); return; }
    if (isCompactUI() && e.target.closest('#whAxisReadout')) {
      setOverview(!isOverview);
    }
  });

  overview.addEventListener('click', (e) => {
    const card = e.target.closest('[data-wh-enter]');
    if (card) { goToRoom(Number(card.dataset.whEnter)); return; }
    if (e.target === overview) setOverview(false);
  });

  if (atelierBtn) atelierBtn.addEventListener('click', () => setOverview(!isOverview));

  window.addEventListener('keydown', (e) => {
    const tag = (document.activeElement && document.activeElement.tagName) || '';
    if (tag === 'INPUT' || tag === 'TEXTAREA') return;
    if (e.key === 'Escape' && isOverview) { e.preventDefault(); setOverview(false); return; }
    if (!isSpatialDesktop()) return;
    if (e.key === 'ArrowDown' || e.key === 'PageDown') { e.preventDefault(); goToRoom(currentIndex + 1); }
    else if (e.key === 'ArrowUp' || e.key === 'PageUp') { e.preventDefault(); goToRoom(currentIndex - 1); }
  });

  // Molette 100 % fluide par inertie cinématique (zéro blocage, zéro retour arrière forcé !)
  window.addEventListener(
    'wheel',
    (e) => {
      if (!isSpatialDesktop() || document.body.classList.contains('is-preloading') || isOverview) return;
      if (e.target && e.target.tagName === 'TEXTAREA') return;

      e.preventDefault();
      const unitScale = e.deltaMode === 1 ? 28 : (e.deltaMode === 2 ? 320 : 1);
      const pxDelta = clamp(e.deltaY * unitScale, -220, 220);

      // Si l'utilisateur change de sens de scroll, annule immédiatement l'inertie inverse
      if (pxDelta !== 0 && Math.sign(pxDelta) !== Math.sign(wheelVel)) {
        wheelVel *= 0.25;
      }

      const activeRoom = ROOMS[currentIndex];
      const inStaticDwell =
        activeRoom &&
        currentIndex !== 3 &&
        currentIndex !== 5 &&
        targetT >= activeRoom.tStart &&
        targetT <= activeRoom.tEnd;

      // Glisse vive et aérienne : 2-3 crans légers font sortir d'un palier sans jamais coller ni freiner
      const impulse = pxDelta * (inStaticDwell ? 0.165 : 0.225);
      wheelVel = clamp(wheelVel + impulse, -58, 58);
    },
    { passive: false }
  );

  // Swipe tactile 1:1 ultra-fluide avec inertie sur téléphone/tablette (zéro saccade !)
  let touchActive = false;
  let touchStartX = 0;
  let touchStartY = 0;
  let touchLastY = 0;
  let touchLastTs = 0;
  let touchSwipeAxis = null; // 'v' | 'h' | null
  let touchVelocity = 0;

  window.addEventListener(
    'touchstart',
    (e) => {
      if (!isSpatialDesktop() || document.body.classList.contains('is-preloading') || isOverview) return;
      if (e.touches.length !== 1) return;
      const tEl = e.target;
      if (tEl && tEl.closest && tEl.closest('.floating-hud, .wh-dock, .wh-overview, input, textarea, select')) return;

      touchActive = true;
      touchSwipeAxis = null;
      touchVelocity = 0;
      wheelVel = 0;
      touchStartX = e.touches[0].clientX;
      touchStartY = e.touches[0].clientY;
      touchLastY = touchStartY;
      touchLastTs = performance.now();
    },
    { passive: true }
  );

  window.addEventListener(
    'touchmove',
    (e) => {
      if (!touchActive || e.touches.length !== 1) return;
      const cx = e.touches[0].clientX;
      const cy = e.touches[0].clientY;
      const totalDx = cx - touchStartX;
      const totalDy = cy - touchStartY;

      if (!touchSwipeAxis && (Math.abs(totalDx) > 8 || Math.abs(totalDy) > 8)) {
        // Sur le tableau Voyages (index 5), un swipe horizontal pilote les 8 photos directement !
        if (currentIndex === 5 && Math.abs(totalDx) > Math.abs(totalDy) * 1.15) {
          touchSwipeAxis = 'h';
          touchActive = false;
          return;
        }
        touchSwipeAxis = 'v';
      }

      if (touchSwipeAxis === 'v') {
        e.preventDefault();
        const stepDy = touchLastY - cy; // glisser vers le haut = avancer dans le loft
        const now = performance.now();
        const stepDt = Math.max(0.008, (now - touchLastTs) / 1000);
        const deltaT = stepDy * 0.056;
        targetT = clamp(targetT + deltaT, 0, MAX_T);
        touchVelocity = lerp(touchVelocity, clamp(deltaT / stepDt, -46, 46), 0.45);
        touchLastY = cy;
        touchLastTs = now;
      }
    },
    { passive: false }
  );

  window.addEventListener(
    'touchend',
    () => {
      if (!touchActive) return;
      touchActive = false;
      if (touchSwipeAxis === 'v' && Math.abs(touchVelocity) > 1.2) {
        wheelVel = clamp(touchVelocity * 0.62, -42, 42);
      }
      touchSwipeAxis = null;
    },
    { passive: true }
  );

  window.addEventListener('touchcancel', () => {
    touchActive = false;
    touchSwipeAxis = null;
  }, { passive: true });

  window.addEventListener(
    'scroll',
    () => {
      if (isSpatialDesktop()) {
        if (window.scrollX !== 0 || window.scrollY !== 0) window.scrollTo(0, 0);
        return;
      }
      const vh = window.innerHeight || 1;
      let bestIdx = 0, bestDist = Infinity;
      ROOMS.forEach((r, i) => {
        const st = document.getElementById(r.id);
        if (!st) return;
        const rect = st.getBoundingClientRect();
        const dist = Math.abs(rect.top + rect.height * 0.35 - vh * 0.45);
        if (dist < bestDist) { bestDist = dist; bestIdx = i; }
      });
      if (bestIdx !== currentIndex) { currentIndex = bestIdx; syncDockState(ROOMS[currentIndex].axis); }
    },
    { passive: true }
  );

  const langObs = new MutationObserver(() => renderSpatialUI());
  langObs.observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });

  const st0El = document.getElementById('station-0');
  const st5Grid = document.querySelector('#station-5 .traj-grid');
  const st3Words = () => Array.from(document.querySelectorAll('#station-3 .st3-quote-clean .aw-word'));

  function updateWorldState(t, camPos) {
    if (!isSpatialDesktop()) return;

    // 1. Station active la plus proche
    let bestRoom = 0, bestDist = Infinity;
    for (let i = 0; i < ROOMS.length; i++) {
      const r = ROOMS[i];
      const d = t < r.tStart ? (r.tStart - t) : (t > r.tEnd ? (t - r.tEnd) : 0);
      if (d < bestDist) { bestDist = d; bestRoom = i; }
    }
    if (bestRoom !== currentIndex) {
      currentIndex = bestRoom;
      try { sessionStorage.setItem('vvc_last_room', String(currentIndex)); } catch (_) {}
    }
    syncDockState();

    // 2. Hero Section (#station-0 Liquid Ink) — passe derrière #warehouseCss3d dès qu'on quitte le Hall
    if (st0El && stageEl) {
      const heroAlpha = isOverview ? 0 : (1 - smoothstep(4.5, 12.0, t));
      const heroZ = smoothstep(0, 12.0, t) * 260;
      st0El.style.opacity = heroAlpha.toFixed(3);
      st0El.style.visibility = heroAlpha > 0.015 ? 'visible' : 'hidden';
      st0El.style.pointerEvents = heroAlpha > 0.55 ? 'auto' : 'none';
      st0El.style.transform = `translate3d(0, 0, ${heroZ.toFixed(1)}px)`;
      stageEl.style.zIndex = heroAlpha > 0.3 ? '18' : '1';
    }

    // 3. Occlusion géométrique stricte + masquage réel des surfaces hors champ
    cssSurfaces.forEach(({ spec, el, obj }) => {
      const canSee = isOverview ? spec.allowOverview : spec.isVisible(t, camPos);
      obj.visible = canSee;
      el.classList.toggle('is-hidden-3d', !canSee);
      el.style.opacity = canSee ? (isOverview ? '0.92' : '1') : '0';

      const isFocused = !isOverview && canSee && currentIndex === spec.index;
      const allowClick = !isOverview && canSee && (isFocused || currentIndex === 0);
      el.style.pointerEvents = allowClick ? 'auto' : 'none';
      el.classList.toggle('is-focused-object', isFocused);
    });

    // 4. Synchro continue des animations internes
    if (st5Grid) st5Grid.style.setProperty('--aw-line-p', clamp((t - 11.5) / 6.5, 0, 1).toFixed(3));

    if (window.CadManifestoController && typeof window.CadManifestoController.setProgress === 'function') {
      const cadP = clamp((t - ROOMS[3].tStart) / (ROOMS[3].tEnd - ROOMS[3].tStart), 0, 1);
      window.CadManifestoController.setProgress(cadP);
    }

    const words = st3Words();
    if (words.length) {
      const qP = clamp((t - 80.0) / 6.5, 0, 1);
      const lit = qP * words.length;
      for (let w = 0; w < words.length; w++) {
        words[w].style.opacity = clamp(0.28 + (lit - w) * 0.72, 0.28, 1).toFixed(2);
      }
    }

    if (window.VoyagesCarouselController && typeof window.VoyagesCarouselController.setProgress === 'function') {
      const voyP = clamp((t - ROOMS[5].tStart) / (ROOMS[5].tEnd - ROOMS[5].tStart), 0, 1);
      window.VoyagesCarouselController.setProgress(voyP);
    }
  }

  function tick(now) {
    requestAnimationFrame(tick);
    if (!isTabVisible) return;

    const dt = lastTime ? Math.min((now - lastTime) / 1000, 0.08) : 0.016;
    lastTime = now;

    curPtr.x = damp(curPtr.x, pointer.x, 5.5, dt);
    curPtr.y = damp(curPtr.y, pointer.y, 5.5, dt);

    if (isSpatialDesktop()) {
      // Intégration fluide de l'inertie molette : zéro rappel arrière, zéro à-coup !
      if (Math.abs(wheelVel) > 0.015) {
        targetT = clamp(targetT + wheelVel * dt, 0, MAX_T);
        wheelVel *= Math.exp(-7.0 * dt);
        if (targetT <= 0 || targetT >= MAX_T) wheelVel = 0;
      } else {
        wheelVel = 0;
      }
      curT = damp(curT, targetT, 11.0, dt);
    } else {
      const maxDoc = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const mobT = clamp((window.scrollY / maxDoc) * MAX_T, 0, MAX_T);
      curT = damp(curT, mobT, 7.5, dt);
    }

    if (renderer && threeCtx) {
      sampleKeyframes(CAM_KEYFRAMES, curT, pathPos, pathLook, getPortraitStrength());
      const desiredPos = isOverview ? OVERVIEW_CAM.pos : pathPos;
      const desiredLook = isOverview ? OVERVIEW_CAM.look : pathLook;

      const camSmooth = isOverview ? 5.2 : 9.6;
      curCamPos.x = damp(curCamPos.x, desiredPos.x, camSmooth, dt);
      curCamPos.y = damp(curCamPos.y, desiredPos.y, camSmooth, dt);
      curCamPos.z = damp(curCamPos.z, desiredPos.z, camSmooth, dt);

      curCamLook.x = damp(curCamLook.x, desiredLook.x, camSmooth, dt);
      curCamLook.y = damp(curCamLook.y, desiredLook.y, camSmooth, dt);
      curCamLook.z = damp(curCamLook.z, desiredLook.z, camSmooth, dt);

      const inCloseFocus = !isOverview && currentIndex >= 1;
      // Parallaxe 3D vivante dans le Hall et en vue [atelier] ; caméra 100 % stable devant
      // chaque objet interactif (aucun bouton ne bouge sous le curseur au survol/clic !)
      const wantHeadScale = (reducedMotion || isCompactUI() || inCloseFocus) ? 0 : 0.54;
      curHeadScale = damp(curHeadScale, wantHeadScale, 7.0, dt);
      const headX = curPtr.x * curHeadScale;
      const headY = -curPtr.y * curHeadScale * 0.56;

      forwardVec.subVectors(curCamLook, curCamPos).normalize();
      rightVec.crossVectors(forwardVec, upVec).normalize();

      threeCtx.camera.position.copy(curCamPos).addScaledVector(rightVec, headX * 0.34);
      threeCtx.camera.position.y += headY * 0.20;

      finalLook.copy(curCamLook)
        .addScaledVector(rightVec, headX * 0.72)
        .addScaledVector(upVec, headY * 0.44);
      threeCtx.camera.lookAt(finalLook);

      if (isSpatialDesktop()) {
        updateWorldState(curT, threeCtx.camera.position);
      }

      renderer.render(threeCtx.scene, threeCtx.camera);

      if (css3dMounted) {
        const scale3d = getActiveCssScale();
        cssCamera.fov = threeCtx.camera.fov;
        cssCamera.aspect = threeCtx.camera.aspect;
        cssCamera.position.copy(threeCtx.camera.position).multiplyScalar(scale3d);
        cssCamera.quaternion.copy(threeCtx.camera.quaternion);
        cssCamera.updateProjectionMatrix();
        cssRenderer.render(cssScene, cssCamera);
      }
    }
  }

  function handleResize() {
    syncCss3dMount();
    const w = window.innerWidth, h = window.innerHeight;
    const fov = computeResponsiveFov();
    if (renderer && threeCtx) {
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, getMaxDpr()));
      renderer.setSize(w, h, false);
      threeCtx.camera.fov = fov;
      threeCtx.camera.aspect = w / h;
      threeCtx.camera.updateProjectionMatrix();
      updateWorldState(curT, threeCtx.camera.position);
    }
    cssCamera.fov = fov;
    cssCamera.aspect = w / h;
    cssCamera.updateProjectionMatrix();
    cssRenderer.setSize(w, h);
    syncDockState();
  }

  syncCss3dMount();
  if (window.VoyagesCarouselController && window.VoyagesCarouselController.refresh) {
    window.VoyagesCarouselController.refresh();
  }
  renderSpatialUI();
  applyHashRoom(true);
  if (threeCtx) updateWorldState(curT, threeCtx.camera.position);
  window.addEventListener('hashchange', () => applyHashRoom(false));
  window.addEventListener('pageshow', (e) => {
    if (e.persisted) {
      isTabVisible = !document.hidden;
      lastTime = performance.now();
      if (renderer && threeCtx) {
        updateWorldState(curT, threeCtx.camera.position);
        renderer.render(threeCtx.scene, threeCtx.camera);
        if (css3dMounted) cssRenderer.render(cssScene, cssCamera);
      }
    }
  });
  window.addEventListener('resize', handleResize, { passive: true });
  window.addEventListener('orientationchange', () => setTimeout(handleResize, 120), { passive: true });
  if (window.visualViewport) {
    window.visualViewport.addEventListener('resize', handleResize, { passive: true });
  }
  requestAnimationFrame(tick);
});
