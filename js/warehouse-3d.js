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
import { GLTFLoader } from './vendor/three/GLTFLoader.js';
import { DRACOLoader } from './vendor/three/DRACOLoader.js';
import { mergeGeometries } from './vendor/three/BufferGeometryUtils.js';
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
    labelFr: 'hall',
    labelEn: 'hall',
    titleFr: 'Hall',
    titleEn: 'Hall',
    tStart: 0,
    tEnd: 8,
    tSnap: 0
  },
  {
    index: 1,
    id: 'station-5',
    labelFr: 'parcours',
    labelEn: 'path',
    titleFr: 'Parcours & Formation',
    titleEn: 'Education & Path',
    tStart: 16,
    tEnd: 26,
    tSnap: 21
  },
  {
    index: 2,
    id: 'station-cert',
    labelFr: 'terrain',
    labelEn: 'field',
    titleFr: 'Certifications & Terrain',
    titleEn: 'Certifications & Field',
    tStart: 34,
    tEnd: 44,
    tSnap: 39
  },
  {
    index: 3,
    id: 'station-4',
    labelFr: 'manifeste',
    labelEn: 'manifesto',
    titleFr: 'Manifeste',
    titleEn: 'Manifesto',
    tStart: 52,
    tEnd: 76,
    tSnap: 53
  },
  {
    index: 4,
    id: 'station-3',
    labelFr: 'tsunami',
    labelEn: 'tsunami',
    titleFr: 'Association Tsunami',
    titleEn: 'Tsunami Association',
    tStart: 84,
    tEnd: 94,
    tSnap: 89
  },
  {
    index: 5,
    id: 'station-2',
    labelFr: 'voyages',
    labelEn: 'travels',
    titleFr: 'Voyages & Horizon',
    titleEn: 'Travels & Horizon',
    tStart: 102,
    tEnd: 122,
    tSnap: 102
  },
  {
    index: 6,
    id: 'station-6',
    labelFr: 'contact',
    labelEn: 'contact',
    titleFr: 'Contact & CV',
    titleEn: 'Contact & Resume',
    tStart: 128,
    tEnd: 136,
    tSnap: 132
  }
];

// Emplacements 3D RÉELS (en mètres) calibrés au millimètre sur chaque support physique
const SURFACE_SPECS = [
  {
    index: 1,
    id: 'station-5',
    kind: 'sheet',
    cssW: 1080,
    cssH: 650,
    pW: 420,
    pH: 253,
    worldW: 1.56,
    pos: [-0.35, 0.878, -5.75],
    rot: [-Math.PI / 2 + 0.045, 0.0, 0],
    order: 'YXZ',
    allowOverview: false,
    isVisible: (t, cam) => t <= 30.5 && cam.y < 4.2 && cam.x < 3.4
  },
  {
    index: 2,
    id: 'station-cert',
    kind: 'board',
    cssW: 1120,
    cssH: 680,
    pW: 450,
    pH: 273,
    worldW: 3.48,
    pos: [13.86, 2.15, -11.9],
    rot: [0, -Math.PI / 2, 0],
    order: 'YXZ',
    allowOverview: false,
    isVisible: (t, cam) => t >= 31.2 && t <= 47.0 && cam.y < 3.75 && cam.x > 2.4,
    fadeAlpha: (t) => smoothstep(31.2, 33.4, t) * (1 - smoothstep(45.0, 47.0, t))
  },
  {
    index: 3,
    id: 'station-4',
    kind: 'monitor',
    cssW: 1120,
    cssH: 700,
    pW: 420,
    pH: 263,
    worldW: 1.74,
    pos: [9.714, 5.96, -15.5],
    rot: [0, -Math.PI / 2, 0],
    order: 'YXZ',
    allowOverview: false,
    // Ne s'allume qu'à l'arrivée effective face à l'écran (évite l'allumage prématuré sur téléphone)
    isVisible: (t, cam) => t >= 51.0 && t <= 77.2 && cam.y > 5.20,
    fadeAlpha: (t) => smoothstep(51.0, 52.4, t) * (1 - smoothstep(75.6, 77.2, t))
  },
  {
    index: 4,
    id: 'station-3',
    kind: 'easel',
    cssW: 1060,
    cssH: 590,
    pW: 410,
    pH: 228,
    worldW: 2.56,
    pos: [-10.068, 1.98, -19.750],
    rot: [0, 0.58, 0],
    order: 'YXZ',
    allowOverview: false,
    isVisible: (t, cam) => t >= 81.4 && t <= 96.8 && cam.y < 3.95,
    fadeAlpha: (t) => smoothstep(81.4, 83.4, t) * (1 - smoothstep(94.6, 96.8, t))
  },
  {
    index: 5,
    id: 'station-2',
    kind: 'frame',
    cssW: 1120,
    cssH: 660,
    pW: 420,
    pH: 248,
    worldW: 4.82,
    pos: [0.0, 2.22, -33.83],
    rot: [0, 0, 0],
    order: 'YXZ',
    allowOverview: false,
    // Ne s'allume qu'à l'arrivée devant la galerie Nord (zéro faux raccord en quittant Mon Engagement)
    isVisible: (t, cam) => t >= 99.6 && t <= 124.4 && cam.y < 3.90,
    fadeAlpha: (t) => smoothstep(99.6, 101.6, t) * (1 - smoothstep(122.4, 124.4, t))
  },
  {
    index: 6,
    id: 'station-6',
    kind: 'card',
    cssW: 980,
    cssH: 630,
    pW: 420,
    pH: 270,
    worldW: 1.58,
    pos: [0.0, 5.708, -26.385],
    rot: [-0.34, Math.PI, 0],
    order: 'YXZ',
    allowOverview: false,
    isVisible: (t, cam) => t >= 126.2 && cam.y > 4.75,
    fadeAlpha: (t) => smoothstep(126.2, 127.8, t)
  }
];

// Trajectoire caméra 3D avec paliers centrés + recul portrait calibré pour remplir ~96 % de l'écran mobile
const CAM_KEYFRAMES = [
  // HALL 00 — Recul portrait léger pour cadrer 100 % du fauteuil bleu devant la table sans le couper
  { t: 0,   pos: [ 0.0,  2.45,  5.6],   look: [ 0.0,  2.25, -10.5], dwell: true, pMul: 1.09 },
  { t: 8,   pos: [-0.15, 2.40,  2.4],   look: [-0.35, 1.65,  -8.0], dwell: true, pMul: 1.08 },
  // Approche vers la table bois
  { t: 12,  pos: [-0.35, 2.45, -3.20],  look: [-0.35, 0.90,  -5.75], pMul: 1.26 },
  // TABLE 01 (Parcours) — Plongée douce centrée sur la feuille
  { t: 16,  pos: [-0.35, 2.34, -5.36],  look: [-0.35, 0.86,  -5.75], dwell: true, pMul: 1.72 },
  { t: 26,  pos: [-0.35, 2.30, -5.40],  look: [-0.35, 0.86,  -5.75], dwell: true, pMul: 1.72 },
  // Transition X propre entre poteaux vers l'alcôve Est
  { t: 30,  pos: [ 4.2,  2.15, -9.8],   look: [12.5,  2.15, -11.6], pMul: 1.28 },
  // MUR 02 (Terrain) — Face à l'écran studio aluminium mur béton Est
  { t: 34,  pos: [ 9.75, 2.15, -11.88], look: [13.86, 2.15, -11.90], dwell: true, pMul: 1.58 },
  { t: 44,  pos: [ 9.80, 2.15, -11.92], look: [13.86, 2.15, -11.90], dwell: true, pMul: 1.58 },
  // Transition Y — Retrait dans la nef puis montée fluide sur la mezzanine (Y=4.4)
  { t: 47,  pos: [ 3.6,  3.50, -9.2],   look: [ 8.8,  5.30, -14.8], pMul: 1.15 },
  { t: 50,  pos: [ 6.2,  5.55, -12.6],  look: [ 9.72, 5.92, -15.50], pMul: 1.28 },
  // POSTE 03 (Manifeste CAO) — Face au Studio Display 32" sur le bureau mezzanine
  { t: 52,  pos: [ 7.90, 5.95, -15.46], look: [ 9.72, 5.92, -15.50], dwell: true, pMul: 1.68 },
  { t: 64,  pos: [ 7.96, 5.94, -15.50], look: [ 9.72, 5.92, -15.50], dwell: true, pMul: 1.68 },
  { t: 76,  pos: [ 7.90, 5.94, -15.54], look: [ 9.72, 5.92, -15.50], dwell: true, pMul: 1.68 },
  // Transition XYZ — Plongée diagonale vers le salon Ouest
  { t: 80,  pos: [ 0.5,  3.75, -16.2],  look: [-9.2,  1.90, -19.6], pMul: 1.15 },
  // SALON 04 (Tsunami) — Face à l'écran OLED trépied chrome près des canapés Togo indigo
  { t: 84,  pos: [-8.38, 1.98, -17.10], look: [-10.08, 1.96, -19.76], dwell: true, pMul: 1.52 },
  { t: 94,  pos: [-8.42, 1.98, -17.16], look: [-10.08, 1.96, -19.76], dwell: true, pMul: 1.52 },
  // Transition XZ vers le grand tableau Voyages galerie Nord
  { t: 98,  pos: [-4.2,  2.16, -24.6],  look: [-1.2,  2.16, -33.6], pMul: 1.15 },
  // CADRE 05 (Voyages) — Arc XZ devant le grand tableau mural
  { t: 102, pos: [-0.95, 2.15, -28.45], look: [ 0.0,  2.16, -33.83], dwell: true, pMul: 1.60 },
  { t: 112, pos: [ 0.0,  2.15, -28.60], look: [ 0.0,  2.16, -33.83], dwell: true, pMul: 1.60 },
  { t: 122, pos: [ 0.95, 2.15, -28.45], look: [ 0.0,  2.16, -33.83], dwell: true, pMul: 1.60 },
  // Transition YZ — Montée sur la passerelle Nord
  { t: 125, pos: [ 1.4,  5.35, -23.0],  look: [ 0.0,  5.20, -26.35], pMul: 1.12 },
  // CARTE 06 (Contact & CV sur MacBook Pro 3D) — Cadre l'écran interactif + le clavier aluminium en dessous
  { t: 128, pos: [ 0.0,  6.44, -28.34], look: [ 0.0,  5.58, -26.42], dwell: true, pMul: 1.52 },
  { t: 136, pos: [ 0.0,  6.40, -28.40], look: [ 0.0,  5.54, -26.42], dwell: true, pMul: 1.52 }
];

const PARCOURS_KEYFRAMES = [
  { t: 0,   pos: [-0.35, 2.55, -2.2],  look: [-0.35, 0.90,  -5.8] },
  { t: 35,  pos: [ 1.8,  2.45, -6.2],  look: [ 5.2,  3.20, -12.0] },
  { t: 70,  pos: [ 6.6,  5.85, -12.6], look: [ 9.5,  5.40, -16.0] },
  { t: 100, pos: [ 0.0,  6.10, -27.2], look: [ 0.0,  2.80,  -7.0] }
];

const OVERVIEW_CAM = {
  pos: new THREE.Vector3(-4.1, 6.15, 5.2),
  look: new THREE.Vector3(0.4, 2.25, -16.5)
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

function sampleKeyframes(frames, t, outPos, outLook, portraitStrength = 0, fovComp = 1.0) {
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

  // Compensation FOV photo (38° desktop / 58° portrait) sur les 6 supports de lecture sans toucher au Hall
  const stationWeight = smoothstep(8.5, 14.0, t);
  const totalMul = mul * lerp(1.0, fovComp, stationWeight);

  // Recul caméra le long de l'axe de visée pour cadrer 100 % de l'objet 3D sans rognage
  if (totalMul > 1.001) {
    outPos.x = outLook.x + (outPos.x - outLook.x) * totalMul;
    outPos.y = outLook.y + (outPos.y - outLook.y) * totalMul;
    outPos.z = outLook.z + (outPos.z - outLook.z) * totalMul;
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
// TEXTURES PROCÉDURALES STUDIO (TAPIS, CLAVIERS, LUMIÈRES & BÉTON BRUT PORTLAND)
// ============================================================================

// Tapis photoréalistes inspirés des références loft : velours bleu indigo brossé (Hall) & sauge vintage patiné (Salon)
function createPlushRugTexture(palette = 'indigo') {
  const c = document.createElement('canvas'); c.width = 512; c.height = 512;
  const ctx = c.getContext('2d');
  let seed = palette === 'indigo' ? 7731 : 4493;
  const rand = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };

  if (palette === 'indigo') {
    // Tapis velours bleu indigo profond brossé à reflets soyeux (réf. Photo 1)
    const bg = ctx.createLinearGradient(0, 0, 512, 512);
    bg.addColorStop(0.0, '#1e324b');
    bg.addColorStop(0.45, '#2b4768');
    bg.addColorStop(1.0, '#182a42');
    ctx.fillStyle = bg; ctx.fillRect(0, 0, 512, 512);

    // Reflets organiques de velours couché (nuances bleu pétrole / ardoise / givré)
    for (let i = 0; i < 65; i++) {
      const cx = rand() * 512, cy = rand() * 512;
      const rx = 55 + rand() * 140, ry = 14 + rand() * 34;
      const light = rand() > 0.45;
      const g = ctx.createRadialGradient(cx, cy, 4, cx, cy, rx);
      g.addColorStop(0, light ? 'rgba(130, 166, 206, 0.16)' : 'rgba(12, 22, 38, 0.22)');
      g.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.save(); ctx.translate(cx, cy); ctx.scale(1, ry / rx);
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, rx, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
    // Fines stries de tissage horizontal + micro-grain fibre
    for (let y = 0; y < 512; y += 2) {
      const a = 0.03 + rand() * 0.07;
      ctx.fillStyle = rand() > 0.5 ? `rgba(180, 208, 238, ${a})` : `rgba(8, 16, 28, ${a * 1.4})`;
      ctx.fillRect(0, y, 512, 1);
    }
    // Bordure surjetée discrète
    ctx.strokeStyle = 'rgba(195, 212, 232, 0.26)'; ctx.lineWidth = 4;
    ctx.strokeRect(4, 4, 504, 504);
    ctx.strokeStyle = 'rgba(10, 18, 30, 0.45)'; ctx.lineWidth = 2;
    ctx.strokeRect(9, 9, 494, 494);
  } else {
    // Tapis persan vintage sauge délavé & pierre (réf. Photo 2)
    ctx.fillStyle = '#5c6b53'; ctx.fillRect(0, 0, 512, 512);
    // Usure patinée pierre / lin
    for (let i = 0; i < 90; i++) {
      const cx = rand() * 512, cy = rand() * 512, r = 18 + rand() * 64;
      const g = ctx.createRadialGradient(cx, cy, 2, cx, cy, r);
      const tone = rand();
      g.addColorStop(0, tone < 0.45 ? 'rgba(198, 201, 188, 0.24)' : (tone < 0.8 ? 'rgba(54, 68, 48, 0.26)' : 'rgba(154, 164, 144, 0.20)'));
      g.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = g; ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
    }
    // Motifs damassés vintage très patinés
    ctx.strokeStyle = 'rgba(218, 220, 208, 0.28)'; ctx.lineWidth = 5;
    ctx.strokeRect(18, 18, 476, 476);
    ctx.strokeStyle = 'rgba(42, 54, 38, 0.34)'; ctx.lineWidth = 3;
    ctx.strokeRect(32, 32, 448, 448);
    ctx.strokeStyle = 'rgba(214, 216, 204, 0.22)'; ctx.lineWidth = 2;
    for (let gy = 72; gy <= 440; gy += 62) {
      for (let gx = 72; gx <= 440; gx += 62) {
        ctx.beginPath(); ctx.arc(gx, gy, 18, 0, Math.PI * 2); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(gx - 12, gy); ctx.lineTo(gx, gy - 12); ctx.lineTo(gx + 12, gy); ctx.lineTo(gx, gy + 12); ctx.closePath(); ctx.stroke();
      }
    }
    // Grain de trame tissée
    for (let y = 0; y < 512; y += 3) {
      ctx.fillStyle = y % 6 === 0 ? 'rgba(230, 232, 220, 0.06)' : 'rgba(28, 36, 26, 0.09)';
      ctx.fillRect(0, y, 512, 1);
    }
  }
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; return tex;
}

// Clavier rétroéclairé + Trackpad Force Touch + grilles haut-parleurs (MacBook Pro Space Silver)
function createMacBookDeckTexture() {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 700;
  const ctx = c.getContext('2d');
  // Aluminium anodisé Space Silver
  const bg = ctx.createLinearGradient(0, 0, 0, 700);
  bg.addColorStop(0, '#cfd4dc'); bg.addColorStop(0.5, '#c6ccd5'); bg.addColorStop(1, '#bcc3cd');
  ctx.fillStyle = bg; ctx.fillRect(0, 0, 1024, 700);

  // Grilles haut-parleurs latérales perforées
  ctx.fillStyle = 'rgba(32, 36, 44, 0.55)';
  [54, 924].forEach((sx) => {
    for (let y = 78; y < 380; y += 9) {
      for (let x = sx; x < sx + 44; x += 7) {
        ctx.fillRect(x, y, 2.2, 2.2);
      }
    }
  });

  // Puits clavier noir anodisé
  ctx.fillStyle = '#15171c';
  ctx.beginPath(); ctx.roundRect(118, 62, 788, 344, 14); ctx.fill();

  // 6 rangées de touches noires mates rétroéclairées subtiles
  const rows = [
    { y: 76,  h: 36, keys: 14 },
    { y: 122, h: 48, keys: 14 },
    { y: 180, h: 48, keys: 14 },
    { y: 238, h: 48, keys: 13 },
    { y: 296, h: 48, keys: 12 },
    { y: 354, h: 42, keys: 9  }
  ];
  rows.forEach((r, ri) => {
    const padX = 132, totalW = 760, gap = 7;
    if (ri === 5) {
      // Barre espace centrale + touches de commande
      const widths = [58, 58, 58, 72, 250, 72, 58, 58, 58];
      let x = padX;
      widths.forEach((kw) => {
        ctx.fillStyle = '#20232b';
        ctx.beginPath(); ctx.roundRect(x, r.y, kw - gap, r.h, 5); ctx.fill();
        ctx.strokeStyle = 'rgba(215, 224, 240, 0.22)'; ctx.lineWidth = 1;
        ctx.strokeRect(x + 2, r.y + 2, kw - gap - 4, r.h - 4);
        x += kw;
      });
    } else {
      const kw = (totalW - gap * (r.keys - 1)) / r.keys;
      for (let k = 0; k < r.keys; k++) {
        const kx = padX + k * (kw + gap);
        ctx.fillStyle = '#1f222a';
        ctx.beginPath(); ctx.roundRect(kx, r.y, kw, r.h, 5); ctx.fill();
        ctx.strokeStyle = 'rgba(215, 226, 244, 0.18)'; ctx.lineWidth = 1;
        ctx.strokeRect(kx + 2, r.y + 2, kw - 4, r.h - 4);
      }
    }
  });

  // Grand Trackpad Force Touch en verre gravé
  ctx.fillStyle = '#b9c0ca';
  ctx.beginPath(); ctx.roundRect(334, 434, 356, 228, 14); ctx.fill();
  ctx.strokeStyle = 'rgba(42, 48, 58, 0.36)'; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.roundRect(334, 434, 356, 228, 14); ctx.stroke();

  // Encoche d'ouverture en façade
  ctx.fillStyle = 'rgba(54, 60, 70, 0.38)';
  ctx.beginPath(); ctx.roundRect(442, 686, 140, 14, 7); ctx.fill();

  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; return tex;
}

// Clavier sans fil compact aluminium pour le poste Mezzanine (Studio Display)
function createMagicKeyboardTexture() {
  const c = document.createElement('canvas'); c.width = 512; c.height = 192;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#d3d7de'; ctx.fillRect(0, 0, 512, 192);
  ctx.fillStyle = '#1d2028';
  for (let row = 0; row < 5; row++) {
    const cols = row === 4 ? 7 : 13;
    const kw = (476 - (cols - 1) * 5) / cols;
    for (let col = 0; col < cols; col++) {
      ctx.beginPath(); ctx.roundRect(18 + col * (kw + 5), 16 + row * 33, kw, 27, 4); ctx.fill();
    }
  }
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; return tex;
}

// Halo gaussien doux autour des ampoules allumées (zéro cône géométrique "Minecraft")
function createBulbHaloTexture() {
  const c = document.createElement('canvas'); c.width = 128; c.height = 128;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(64, 64, 2, 64, 64, 62);
  g.addColorStop(0.0, 'rgba(255, 240, 210, 0.92)');
  g.addColorStop(0.24, 'rgba(255, 216, 158, 0.45)');
  g.addColorStop(0.58, 'rgba(255, 198, 130, 0.12)');
  g.addColorStop(1.0, 'rgba(255, 190, 120, 0.0)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; return tex;
}

// Forme rectangulaire arrondie extrudée avec chanfrein (châssis MacBook Pro, Studio Display, OLED TV)
function createRoundedBoxGeo(w, h, d, r = 0.04, bevel = 0.008) {
  const s = new THREE.Shape();
  const hw = w * 0.5 - bevel, hh = h * 0.5 - bevel;
  const rad = Math.min(r, hw * 0.45, hh * 0.45);
  s.moveTo(-hw + rad, -hh);
  s.lineTo(hw - rad, -hh); s.quadraticCurveTo(hw, -hh, hw, -hh + rad);
  s.lineTo(hw, hh - rad); s.quadraticCurveTo(hw, hh, hw - rad, hh);
  s.lineTo(-hw + rad, hh); s.quadraticCurveTo(-hw, hh, -hw, hh - rad);
  s.lineTo(-hw, -hh + rad); s.quadraticCurveTo(-hw, -hh, -hw + rad, -hh);
  const geo = new THREE.ExtrudeGeometry(s, {
    depth: Math.max(0.006, d - bevel * 2),
    bevelEnabled: true, bevelSegments: 2, steps: 1, bevelSize: bevel, bevelThickness: bevel, curveSegments: 8
  });
  geo.center();
  return geo;
}

// Œuvres de musée réelles 100 % Domaine Public (Wikimedia Commons, droits expirés > 70 ans post-mortem)
const GALLERY_ARTWORKS = [
  'images/artworks/hokusai_wave.jpg',      // 0: Katsushika Hokusai, La Grande Vague de Kanagawa (c. 1831)
  'images/artworks/mondrian_comp.jpg',     // 1: Piet Mondrian, Composition II en rouge, bleu et jaune (1930)
  'images/artworks/kandinsky_comp8.jpg',   // 2: Wassily Kandinsky, Composition VIII (1923)
  'images/artworks/malevich_suprem.jpg',   // 3: Kazimir Malevich, Composition suprématiste (1916)
  'images/artworks/hilma_swan.jpg',        // 4: Hilma af Klint, Le Cygne, n° 17 (1915)
  'images/artworks/van_gogh_starry.jpg'    // 5: Vincent van Gogh, La Nuit étoilée (1889)
];

// Lumière du jour architecturale neutre blanche (exact ton photo référence #9D9D9B / #AEADA8)
function createSkyBackdropTexture() {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 512;
  const ctx = c.getContext('2d');
  const g = ctx.createLinearGradient(0, 0, 0, 512);
  g.addColorStop(0.0, '#b0b0ad');
  g.addColorStop(0.34, '#d0d0cd');
  g.addColorStop(0.68, '#ecece9');
  g.addColorStop(0.86, '#f8f8f6');
  g.addColorStop(1.0, '#b8b7b3');
  ctx.fillStyle = g; ctx.fillRect(0, 0, 1024, 512);

  // Voiles nuageux neutres diffus
  for (let i = 0; i < 18; i++) {
    const cx = (i * 117) % 1024, cy = 44 + ((i * 53) % 190), rx = 110 + (i % 4) * 56;
    const rg = ctx.createRadialGradient(cx, cy, 8, cx, cy, rx);
    rg.addColorStop(0, 'rgba(255, 255, 253, 0.36)');
    rg.addColorStop(1, 'rgba(255, 255, 253, 0)');
    ctx.fillStyle = rg; ctx.fillRect(cx - rx, cy - rx * 0.40, rx * 2, rx * 0.80);
  }

  // Silhouettes architecturales gris pierre neutre au loin
  ctx.fillStyle = 'rgba(84, 83, 79, 0.46)';
  const bldgs = [
    [0, 315, 110, 197], [105, 278, 92, 234], [190, 330, 130, 182], [312, 255, 105, 257],
    [410, 298, 140, 214], [542, 266, 88, 246], [622, 312, 132, 200], [748, 248, 118, 264],
    [858, 292, 166, 220]
  ];
  bldgs.forEach(([bx, by, bw, bh]) => ctx.fillRect(bx, by, bw, bh));

  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; return tex;
}

// Étalonnage exact béton brut Portland de la référence photo (#9D9D9B / #AEADA8 / #605E58 — neutre, zéro bleu, zéro jaune)
function gradeCoolMineralConcrete(ctx, w, h, seedStart, strength) {
  const imgData = ctx.getImageData(0, 0, w, h);
  const d = imgData.data;
  let s = seedStart;
  for (let i = 0; i < d.length; i += 4) {
    const lum = 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];
    s = (s * 1664525 + 1013904223) >>> 0;
    const grain = (((s >>> 24) & 255) / 255 - 0.5) * strength;
    const base = clamp(lum * 1.03 + grain, 0, 255);
    // Ratio exact mesuré sur la référence photo (R: 1.000, G: 0.994, B: 0.972)
    d[i]     = clamp(base * 1.002 + 6, 0, 255);
    d[i + 1] = clamp(base * 0.996 + 6, 0, 255);
    d[i + 2] = clamp(base * 0.974 + 5, 0, 255);
  }
  ctx.putImageData(imgData, 0, 0);
}

function createWaxedConcreteFloorTextures(baseImg) {
  const S = 1024;
  const c = document.createElement('canvas'); c.width = S; c.height = S;
  const ctx = c.getContext('2d');
  ctx.drawImage(baseImg, 0, 0, S, S);
  gradeCoolMineralConcrete(ctx, S, S, 918273, 14);

  // Voile uniforme béton ciré minéral neutre (adoucit le grain brut en surface talochée)
  ctx.fillStyle = 'rgba(176, 175, 170, 0.24)';
  ctx.fillRect(0, 0, S, S);

  // Helper de tracé seamless (boucle sur les 9 tuiles adjacentes -> zéro joint visible)
  const drawTiled = (drawFn) => {
    for (let ox = -S; ox <= S; ox += S) {
      for (let oy = -S; oy <= S; oy += S) {
        drawFn(ox, oy);
      }
    }
  };

  let seed = 48271;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  // 1. Nuages organiques de béton ciré taloché (taches douces claires & sombres)
  for (let i = 0; i < 46; i++) {
    const cx = rand() * S;
    const cy = rand() * S;
    const rx = 70 + rand() * 165;
    const ry = rx * (0.45 + rand() * 0.55);
    const angle = rand() * Math.PI;
    const isLight = i % 2 === 0;
    const alpha = 0.045 + rand() * 0.065;
    drawTiled((ox, oy) => {
      if (cx + ox + rx < 0 || cx + ox - rx > S || cy + oy + rx < 0 || cy + oy - rx > S) return;
      ctx.save();
      ctx.translate(cx + ox, cy + oy);
      ctx.rotate(angle);
      ctx.scale(1, ry / rx);
      const g = ctx.createRadialGradient(0, 0, rx * 0.08, 0, 0, rx);
      g.addColorStop(0, isLight ? `rgba(232, 231, 226, ${alpha})` : `rgba(88, 87, 82, ${alpha})`);
      g.addColorStop(0.6, isLight ? `rgba(218, 217, 212, ${alpha * 0.45})` : `rgba(104, 103, 98, ${alpha * 0.42})`);
      g.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(0, 0, rx, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });
  }

  // 2. Légères taches minérales et micro-mouchetage naturel (béton ciré légèrement tacheté, sans motifs géométriques répétitifs)
  for (let i = 0; i < 820; i++) {
    const x = rand() * S;
    const y = rand() * S;
    const r = 0.8 + Math.pow(rand(), 2.4) * 4.4;
    const dark = rand() > 0.34;
    const a = 0.045 + rand() * 0.10;
    ctx.fillStyle = dark ? `rgba(72, 71, 67, ${a})` : `rgba(236, 235, 230, ${a * 0.85})`;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // 3. Quelques marbrures minérales organiques très diffuses (zéro cercle/arc visible)
  for (let i = 0; i < 18; i++) {
    const cx = rand() * S, cy = rand() * S;
    const rad = 28 + rand() * 54;
    const isDark = i % 3 !== 0;
    const a = 0.055 + rand() * 0.055;
    drawTiled((ox, oy) => {
      if (cx + ox + rad < 0 || cx + ox - rad > S || cy + oy + rad < 0 || cy + oy - rad > S) return;
      const g = ctx.createRadialGradient(cx + ox, cy + oy, 2, cx + ox, cy + oy, rad);
      g.addColorStop(0, isDark ? `rgba(82, 81, 76, ${a})` : `rgba(232, 231, 226, ${a})`);
      g.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(cx + ox, cy + oy, rad, 0, Math.PI * 2);
      ctx.fill();
    });
  }

  const map = new THREE.CanvasTexture(c);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = map.wrapT = THREE.RepeatWrapping;

  // 4. Carte de rugosité satinée dédiée au béton ciré (zones lustrées 0.25 <-> zones minérales 0.46)
  const R = 512;
  const rc = document.createElement('canvas'); rc.width = R; rc.height = R;
  const rctx = rc.getContext('2d');
  rctx.fillStyle = 'rgb(96, 96, 96)'; // ~0.376 satin ciré
  rctx.fillRect(0, 0, R, R);
  for (let i = 0; i < 36; i++) {
    const cx = rand() * R, cy = rand() * R, rad = 45 + rand() * 95;
    const glossy = i % 2 === 0;
    const g = rctx.createRadialGradient(cx, cy, 4, cx, cy, rad);
    g.addColorStop(0, glossy ? 'rgba(62, 62, 62, 0.45)' : 'rgba(134, 134, 134, 0.34)');
    g.addColorStop(1, 'rgba(96, 96, 96, 0)');
    rctx.fillStyle = g;
    rctx.fillRect(cx - rad, cy - rad, rad * 2, rad * 2);
  }
  const roughnessMap = new THREE.CanvasTexture(rc);
  roughnessMap.wrapS = roughnessMap.wrapT = THREE.RepeatWrapping;

  return { map, roughnessMap };
}

function createBoardFormedConcreteOverlay(baseImg) {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 1024;
  const ctx = c.getContext('2d'); ctx.drawImage(baseImg, 0, 0, 1024, 1024);
  gradeCoolMineralConcrete(ctx, 1024, 1024, 441923, 30);

  // Variations subtiles entre panneaux banchés (gris ciment neutre pur)
  const panelAlphas = [-0.055, 0.045, -0.035, 0.05, 0.025, -0.045, 0.035, -0.025];
  for (let row = 0; row < 4; row++) {
    for (let col = 0; col < 2; col++) {
      const a = panelAlphas[(row * 2 + col) % panelAlphas.length];
      ctx.fillStyle = a > 0 ? `rgba(236, 235, 231, ${a})` : `rgba(42, 41, 38, ${-a})`;
      ctx.fillRect(col * 512, row * 256, 512, 256);
    }
  }

  // Coulures minérales très discrètes sous les joints horizontaux
  for (let y = 0; y < 1024; y += 256) {
    const sg = ctx.createLinearGradient(0, y, 0, y + 58);
    sg.addColorStop(0, 'rgba(42, 41, 38, 0.18)');
    sg.addColorStop(1, 'rgba(42, 41, 38, 0)');
    ctx.fillStyle = sg; ctx.fillRect(0, y, 1024, 58);
  }

  // Joints de banches horizontaux & verticaux nets + micro-chanfrein lumineux
  ctx.strokeStyle = 'rgba(42, 41, 38, 0.44)'; ctx.lineWidth = 2.4;
  for (let y = 0; y < 1024; y += 256) { ctx.beginPath(); ctx.moveTo(0, y + 1); ctx.lineTo(1024, y + 1); ctx.stroke(); }
  for (let x = 0; x < 1024; x += 512) { ctx.beginPath(); ctx.moveTo(x + 1, 0); ctx.lineTo(x + 1, 1024); ctx.stroke(); }
  ctx.strokeStyle = 'rgba(240, 239, 235, 0.16)'; ctx.lineWidth = 1.2;
  for (let y = 0; y < 1024; y += 256) { ctx.beginPath(); ctx.moveTo(0, y + 3.5); ctx.lineTo(1024, y + 3.5); ctx.stroke(); }

  // Trous de banches coniques réalistes (tiges filetées de coffrage)
  for (let y = 64; y < 1024; y += 128) {
    for (let x = 128; x < 1024; x += 256) {
      const hg = ctx.createRadialGradient(x, y, 1.5, x, y, 10);
      hg.addColorStop(0, 'rgba(28, 27, 25, 0.74)');
      hg.addColorStop(0.55, 'rgba(46, 45, 41, 0.36)');
      hg.addColorStop(1, 'rgba(46, 45, 41, 0)');
      ctx.fillStyle = hg;
      ctx.beginPath(); ctx.arc(x, y, 10, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(24, 23, 21, 0.86)';
      ctx.beginPath(); ctx.arc(x, y, 4.2, 0, Math.PI * 2); ctx.fill();
    }
  }
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.wrapS = tex.wrapT = THREE.RepeatWrapping; return tex;
}

// Plateau bois/pierre chanfreiné (supprime les arêtes dures "Minecraft")
function createBeveledSlabGeo(w, h, d, bevel = 0.018) {
  const s = new THREE.Shape();
  const hw = Math.max(0.02, w * 0.5 - bevel);
  const hd = Math.max(0.02, d * 0.5 - bevel);
  s.moveTo(-hw, -hd); s.lineTo(hw, -hd); s.lineTo(hw, hd); s.lineTo(-hw, hd); s.closePath();
  const geo = new THREE.ExtrudeGeometry(s, {
    depth: Math.max(0.01, h - bevel * 2),
    bevelEnabled: true,
    bevelSegments: 2,
    steps: 1,
    bevelSize: bevel,
    bevelThickness: bevel
  });
  geo.rotateX(-Math.PI / 2);
  geo.center();
  const uv = geo.attributes.uv;
  if (uv) {
    for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / 1.8, uv.getY(i) / 1.8);
    uv.needsUpdate = true;
  }
  return geo;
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

// Plage de lumière zénithale blanche neutre projetée sur le sol béton (#AEADA8)
function createLightPoolTexture() {
  const c = document.createElement('canvas'); c.width = 128; c.height = 128;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(64, 64, 4, 64, 64, 62);
  g.addColorStop(0.0, 'rgba(248, 248, 245, 0.94)');
  g.addColorStop(0.48, 'rgba(232, 231, 226, 0.38)');
  g.addColorStop(1.0, 'rgba(220, 219, 214, 0.0)');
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
function buildWarehouseHome(canvas, renderer, perf = { isLowEnd: false, onProgress: null, onAssetsLoaded: null }) {
  const isLowEnd = !!perf.isLowEnd;
  const reportProgress = (p, stage) => { if (perf.onProgress) perf.onProgress(p, stage); };
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x3a3936);
  scene.fog = new THREE.Fog(0x9a9996, 30, 82);

  const camera = new THREE.PerspectiveCamera(50, window.innerWidth / window.innerHeight, 0.1, 120);

  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();
  const fallbackEnv = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = fallbackEnv;
  scene.environmentIntensity = isLowEnd ? 0.74 : 0.66;

  // LoadingManager réel pour piloter la jauge du preloader Awwwards (0 -> 100%)
  const loadManager = new THREE.LoadingManager();
  let texturesDone = false;
  let concreteOverlaysPending = 2;
  const maybeNotifyAssetsReady = () => {
    if (texturesDone && concreteOverlaysPending <= 0 && perf.onAssetsLoaded) {
      perf.onAssetsLoaded();
      perf.onAssetsLoaded = null;
    }
  };
  loadManager.onProgress = (_url, loaded, total) => {
    const ratio = total > 0 ? loaded / total : 1;
    reportProgress(0.18 + ratio * 0.72, ratio < 0.75 ? 'textures' : 'lighting');
  };
  loadManager.onLoad = () => {
    texturesDone = true;
    reportProgress(0.92, 'lighting');
    maybeNotifyAssetsReady();
  };
  loadManager.onError = () => {
    texturesDone = true;
    maybeNotifyAssetsReady();
  };

  if (!isLowEnd) {
    new RGBELoader(loadManager).load(
      'images/pbr/loft_env_1k.hdr',
      (hdrTex) => {
        const envRT = pmrem.fromEquirectangular(hdrTex);
        scene.environment = envRT.texture;
        scene.environmentIntensity = 0.78;
        hdrTex.dispose(); fallbackEnv.dispose();
      },
      undefined,
      () => {}
    );
  }

  const maxAniso = isLowEnd ? 4 : Math.min(8, renderer.capabilities.getMaxAnisotropy());
  const texLoader = new THREE.TextureLoader(loadManager);
  function loadTex(url, rx = 1, ry = 1, isColor = false) {
    const t = texLoader.load(url);
    t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); t.anisotropy = maxAniso;
    if (isColor) t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }

  // Sol en béton ciré minéral légèrement tacheté (fini satiné sans quadrillage, reflets doux de verrière)
  const matFloor = new THREE.MeshStandardMaterial({
    map: loadTex('images/pbr/floor_diff.jpg', 1, 1, true),
    normalMap: loadTex('images/pbr/floor_nor.jpg', 1, 1, false),
    normalScale: new THREE.Vector2(0.28, 0.28),
    roughnessMap: loadTex('images/pbr/floor_rough.jpg', 1, 1, false),
    color: new THREE.Color(0xbab9b4), roughness: 0.42, metalness: 0.06, envMapIntensity: 1.15
  });
  const floorImg = new Image();
  floorImg.onload = () => {
    const waxed = createWaxedConcreteFloorTextures(floorImg);
    waxed.map.anisotropy = maxAniso;
    waxed.roughnessMap.anisotropy = maxAniso;
    matFloor.map = waxed.map;
    matFloor.roughnessMap = waxed.roughnessMap;
    matFloor.roughness = 1.0; // Piloté directement par la carte satinée (0.25..0.46)
    matFloor.color.setHex(0xd6d5d0);
    matFloor.needsUpdate = true;
    concreteOverlaysPending--;
    maybeNotifyAssetsReady();
  };
  floorImg.onerror = () => { concreteOverlaysPending--; maybeNotifyAssetsReady(); };
  floorImg.src = 'images/pbr/floor_diff.jpg';

  const wallDiff = loadTex('images/pbr/wall_diff.jpg', 1, 1, true);
  const wallNor = loadTex('images/pbr/wall_nor.jpg', 1, 1, false);
  const wallRough = loadTex('images/pbr/wall_rough.jpg', 1, 1, false);

  const matWall = new THREE.MeshStandardMaterial({
    map: wallDiff, normalMap: wallNor, normalScale: new THREE.Vector2(1.25, 1.25),
    roughnessMap: wallRough, color: 0xb4b3ae, roughness: 0.88, metalness: 0.03
  });
  const matConcreteStruct = new THREE.MeshStandardMaterial({
    map: wallDiff, normalMap: wallNor, normalScale: new THREE.Vector2(1.30, 1.30),
    roughnessMap: wallRough, color: 0xbcbab5, roughness: 0.86, metalness: 0.03
  });
  const matMezzConcrete = new THREE.MeshStandardMaterial({
    map: wallDiff, normalMap: wallNor, normalScale: new THREE.Vector2(1.25, 1.25),
    roughnessMap: wallRough, color: 0xc0bfba, roughness: 0.85, metalness: 0.03
  });
  const boardImg = new Image();
  boardImg.onload = () => {
    const bfTex = createBoardFormedConcreteOverlay(boardImg);
    bfTex.anisotropy = maxAniso;
    [matWall, matConcreteStruct, matMezzConcrete].forEach((m) => {
      m.map = bfTex;
      m.color.setHex(0xd2d1cc);
      m.needsUpdate = true;
    });
    concreteOverlaysPending--;
    maybeNotifyAssetsReady();
  };
  boardImg.onerror = () => { concreteOverlaysPending--; maybeNotifyAssetsReady(); };
  boardImg.src = 'images/pbr/wall_diff.jpg';

  // Bois fumé / frêne minéral sobre (s'accorde au béton gris-bleu sans jaunir la scène)
  const matDarkWood = new THREE.MeshStandardMaterial({
    map: loadTex('images/pbr/wood_diff.jpg', 1, 1, true), normalMap: loadTex('images/pbr/wood_nor.jpg', 1, 1, false),
    normalScale: new THREE.Vector2(0.95, 0.95), roughnessMap: loadTex('images/pbr/wood_rough.jpg', 1, 1, false),
    color: 0x524c48, roughness: 0.62, metalness: 0.04
  });
  const matWarmWalnut = new THREE.MeshStandardMaterial({
    map: loadTex('images/pbr/wood_diff.jpg', 1, 1, true), normalMap: loadTex('images/pbr/wood_nor.jpg', 1, 1, false),
    roughnessMap: loadTex('images/pbr/wood_rough.jpg', 1, 1, false), color: 0x6c635c, roughness: 0.56, metalness: 0.04
  });

  // Matériaux PBR calibrés (Ch. 07)
  const matBlackSteel = new THREE.MeshStandardMaterial({ color: 0x1a1e24, roughness: 0.34, metalness: 0.90 });
  const matBrushedAlu = new THREE.MeshStandardMaterial({ color: 0xc8ced6, roughness: 0.22, metalness: 0.92 });
  const matSpaceSilver = new THREE.MeshStandardMaterial({ color: 0xd6dbe3, roughness: 0.20, metalness: 0.92 });
  const matChromeStand = new THREE.MeshStandardMaterial({ color: 0xe4e8ee, roughness: 0.14, metalness: 0.96 });
  const matBrass = new THREE.MeshStandardMaterial({ color: 0xc2a878, roughness: 0.22, metalness: 0.92 });
  const matPatinaSteel = new THREE.MeshStandardMaterial({ color: 0x2a313a, roughness: 0.44, metalness: 0.76 });
  const matDarkScreen = new THREE.MeshPhysicalMaterial({ color: 0x0b0e14, roughness: 0.12, metalness: 0.18, clearcoat: 0.72, clearcoatRoughness: 0.14 });
  const matTravertine = new THREE.MeshStandardMaterial({ map: wallDiff, normalMap: wallNor, color: 0xd0cec6, roughness: 0.78, metalness: 0.02 });
  const matMacBookDeck = new THREE.MeshStandardMaterial({ map: createMacBookDeckTexture(), roughness: 0.34, metalness: 0.62 });
  const matMagicKb = new THREE.MeshStandardMaterial({ map: createMagicKeyboardTexture(), roughness: 0.38, metalness: 0.48 });

  const fabricNor = loadTex('images/pbr/fabric_nor.jpg', 5.0, 5.0, false);
  const fabricRough = loadTex('images/pbr/fabric_rough.jpg', 5.0, 5.0, false);

  const matBlueVelvet = new THREE.MeshPhysicalMaterial({
    color: 0x2806e8, normalMap: fabricNor, normalScale: new THREE.Vector2(0.75, 0.75),
    roughnessMap: fabricRough, roughness: 0.86, metalness: 0.0, sheen: 1.0, sheenRoughness: 0.48, sheenColor: 0x7060ff
  });
  // Velours côtelé indigo profond (type Ligne Roset Togo, réf. Photo 2)
  const matTogoIndigo = new THREE.MeshPhysicalMaterial({
    color: 0x243b67, normalMap: fabricNor, normalScale: new THREE.Vector2(0.85, 0.85),
    roughnessMap: fabricRough, roughness: 0.88, metalness: 0.0, sheen: 1.0, sheenRoughness: 0.45, sheenColor: 0x6c90d4
  });
  const matBlueLeather = new THREE.MeshPhysicalMaterial({
    color: 0x2408d4, normalMap: fabricNor, normalScale: new THREE.Vector2(0.30, 0.30),
    roughness: 0.38, metalness: 0.05, clearcoat: 0.35, clearcoatRoughness: 0.40
  });
  const matPillowCharcoal = new THREE.MeshStandardMaterial({ color: 0x252a33, normalMap: fabricNor, roughness: 0.90 });
  const matPillowLinen = new THREE.MeshStandardMaterial({ color: 0xdad7cf, normalMap: fabricNor, roughness: 0.92 });
  const matArchivalPaper = new THREE.MeshStandardMaterial({ color: 0xf5f5f3, roughness: 0.92, metalness: 0.0 });
  const matGlass = new THREE.MeshPhysicalMaterial({ color: 0xeaeae7, roughness: 0.08, metalness: 0.10, transparent: true, opacity: 0.18, depthWrite: false });
  const skyTex = createSkyBackdropTexture();
  const matSkylightGlow = new THREE.MeshBasicMaterial({ map: skyTex, color: 0xf4f4f1, fog: false });
  // Ampoules et halos doux réalistes (zéro cône dur "Minecraft")
  const matWarmBulb = new THREE.MeshStandardMaterial({ color: 0xfff4dd, emissive: 0xffcf84, emissiveIntensity: 3.0, roughness: 0.2, toneMapped: false });
  const matAmberShade = new THREE.MeshStandardMaterial({ color: 0xf6d8aa, emissive: 0xffa84c, emissiveIntensity: 1.35, roughness: 0.72, side: THREE.DoubleSide });
  const matBulbHalo = new THREE.SpriteMaterial({
    map: createBulbHaloTexture(), transparent: true, opacity: 0.42, depthWrite: false, blending: THREE.AdditiveBlending
  });

  const matStonePot = new THREE.MeshStandardMaterial({ map: wallDiff, normalMap: wallNor, color: 0x868580, roughness: 0.90, metalness: 0.04 });
  const matContactShadow = new THREE.MeshBasicMaterial({
    map: createContactShadowTexture(), transparent: true, opacity: 0.84, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1
  });
  const matLightPool = new THREE.MeshBasicMaterial({
    map: createLightPoolTexture(), transparent: true, opacity: 0.11, depthWrite: false, blending: THREE.AdditiveBlending
  });

  // Batching InstancedMesh (boîtes uniformes, ombres de contact) + mergeGeometries (architecture béton/bois -> < 80 draw calls)
  const BATCHABLE_MATS = new Set([
    matBlackSteel, matPatinaSteel, matBrushedAlu, matBrass, matWarmBulb,
    matPillowCharcoal, matPillowLinen, matArchivalPaper, matBlueVelvet, matBlueLeather
  ]);
  const MERGEABLE_MATS = new Set([
    matFloor, matWall, matConcreteStruct, matMezzConcrete, matDarkWood, matWarmWalnut
  ]);
  const boxBatches = new Map();
  const staticMergeBuckets = new Map();
  const contactShadowEntries = [];
  const glbPlacements = {
    potted_plant_01: [],
    potted_plant_02: [],
    mid_century_lounge_chair: [],
    dining_chair_02: [],
    hanging_industrial_lamp: [],
    modern_coffee_table_01: [],
    coffee_table_round_01: [],
    desk_lamp_arm_01: []
  };
  const _dummy = new THREE.Object3D();

  function addContactShadow(x, y, z, w, d, ry = 0) {
    contactShadowEntries.push({ x, y: y + 0.008, z, w, d, ry });
  }

  function pushStaticGeo(geo, mat, cast, recv) {
    const c = !!(cast && !isLowEnd);
    const r = !!(recv !== false && !isLowEnd);
    const key = `${mat.uuid}_${c ? 1 : 0}_${r ? 1 : 0}`;
    let bucket = staticMergeBuckets.get(key);
    if (!bucket) { bucket = { mat, cast: c, recv: r, geos: [] }; staticMergeBuckets.set(key, bucket); }
    const g = geo.index ? geo.toNonIndexed() : geo;
    bucket.geos.push(g);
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
    const geo = createMetricBoxGeo(w, h, d, tile);
    if (MERGEABLE_MATS.has(mat)) {
      _dummy.position.set(x, y, z);
      _dummy.rotation.order = opts.order || 'XYZ';
      _dummy.rotation.set(opts.rx || 0, opts.ry || 0, opts.rz || 0);
      _dummy.scale.set(1, 1, 1);
      _dummy.updateMatrix();
      geo.applyMatrix4(_dummy.matrix);
      pushStaticGeo(geo, mat, opts.cast, opts.recv);
      return null;
    }
    const m = new THREE.Mesh(geo, mat);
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
  const eastSkyPanel = new THREE.Mesh(new THREE.PlaneGeometry(16.0, 3.0), new THREE.MeshBasicMaterial({ map: skyTex, color: 0xf4f4f1, fog: false }));
  eastSkyPanel.rotation.y = -Math.PI / 2; eastSkyPanel.position.set(14.55, 6.9, -7.0); scene.add(eastSkyPanel);

  // Plinthes creuses architecturales en acier noir le long des murs (détail fin, fin du côté "cubes posés")
  addBox(28.0, 0.10, 0.06, matBlackSteel, 0, 0.05, -33.97);
  addBox(0.06, 0.10, 42.0, matBlackSteel, 13.97, 0.05, -13.0);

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
  // Arbres de cour extérieure visibles à travers la grande verrière Ouest
  if (!isLowEnd) {
    [-28, -20, -11, -3].forEach((tz) => addIndoorTree(-17.8, 0, tz, 1.85));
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
    // Ordre ZYX : bascule à plat face vers le bas (Rx=+90°) puis pente de toit en ^ (Rz=-side*skySlope)
    plane.rotation.order = 'ZYX';
    plane.rotation.x = Math.PI / 2;
    plane.rotation.z = -side * skySlope;
    scene.add(plane);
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

  function addSegmentalArchMerged(span, totalH, curveRise, thickness, mat, x, y, z, ry = 0) {
    const halfW = span * 0.5, rx = halfW * 0.90, ryCurve = Math.min(curveRise, totalH - 0.55);
    const shape = new THREE.Shape();
    shape.moveTo(-halfW, 0); shape.lineTo(-halfW, totalH); shape.lineTo(halfW, totalH); shape.lineTo(halfW, 0);
    shape.lineTo(rx, 0); shape.absellipse(0, 0, rx, ryCurve, 0, Math.PI, false, 0); shape.lineTo(-halfW, 0);
    const geo = new THREE.ExtrudeGeometry(shape, { depth: thickness, bevelEnabled: false, curveSegments: 22 });
    geo.translate(0, 0, -thickness * 0.5);
    const uv = geo.attributes.uv;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / 3.6, uv.getY(i) / 3.6);
    _dummy.position.set(x, y, z);
    _dummy.rotation.order = 'XYZ';
    _dummy.rotation.set(0, ry, 0);
    _dummy.scale.set(1, 1, 1);
    _dummy.updateMatrix();
    geo.applyMatrix4(_dummy.matrix);
    pushStaticGeo(geo, mat, true, true);
  }

  [-2.0, -10.0, -18.0].forEach((zMid) => {
    COL_XS.forEach((cx) => {
      addSegmentalArchMerged(7.4, 2.55, 1.55, 0.52, matConcreteStruct, cx, 6.15, zMid, Math.PI / 2);
    });
  });
  [2.0, -14.0].forEach((az) => {
    addSegmentalArchMerged(10.6, 2.55, 1.65, 0.54, matConcreteStruct, 0, 6.15, az, 0);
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

  // Helpers mobilier 100 % cohérent (9 modèles .glb CC0 Poly Haven + halos doux réalistes)
  function addBulbHalo(x, y, z, size = 0.75) {
    const sp = new THREE.Sprite(matBulbHalo);
    sp.position.set(x, y, z);
    sp.scale.set(size, size, 1);
    scene.add(sp);
  }

  function addIndoorTree(x, y, z, scale = 1.0) {
    const h = 2.05 * scale;
    glbPlacements.potted_plant_01.push({ x, y, z, targetHeight: h, ry: (x * 1.7 + z * 0.9) % (Math.PI * 2), cast: !isLowEnd });
    addContactShadow(x, y, z, 1.12 * scale, 1.12 * scale);
  }

  function addPottedPalm(x, y, z, scale = 1.0) {
    const h = 1.18 * scale;
    glbPlacements.potted_plant_02.push({ x, y, z, targetHeight: h, ry: (x * 2.1 - z * 1.3) % (Math.PI * 2), cast: !isLowEnd });
    addContactShadow(x, y, z, 0.86 * scale, 0.86 * scale);
  }

  function addBlueMidCenturyChair(x, y, z, ry = 0) {
    glbPlacements.mid_century_lounge_chair.push({ x, y, z, targetHeight: 0.90, ry, cast: !isLowEnd });
    addContactShadow(x, y, z, 1.06, 1.06, ry);
  }

  function addDiningChair(x, y, z, ry = 0) {
    glbPlacements.dining_chair_02.push({ x, y, z, targetHeight: 0.84, ry, cast: !isLowEnd });
    addContactShadow(x, y, z, 0.72, 0.72, ry);
  }

  // Suspension industrielle Poly Haven ALLUMÉE (ampoule chaude + halo gaussien naturel, zéro cône Minecraft)
  function addIndustrialPendant(x, topY, lampY, z) {
    const lampH = 0.72;
    const cableBottom = lampY + lampH - 0.08;
    const cableLen = Math.max(0.3, topY - cableBottom);
    addBox(0.022, cableLen, 0.022, matBlackSteel, x, cableBottom + cableLen * 0.5, z);
    glbPlacements.hanging_industrial_lamp.push({ x, y: lampY, z, targetHeight: lampH, ry: 0, cast: !isLowEnd });
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.085, 12, 10), matWarmBulb);
    bulb.position.set(x, lampY + 0.14, z);
    scene.add(bulb);
    addBulbHalo(x, lampY + 0.12, z, 0.95);
  }

  // Lampadaire arc brutaliste ALLUMÉ (ancré derrière le canapé, jamais en collision avec un meuble)
  function addArchedFloorLamp(x, y, z, ry = 0, withLight = false) {
    const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry;
    addContactShadow(x, y, z, 0.68, 0.68);
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.26, 0.04, 18), matBlackSteel);
    base.position.y = 0.02; g.add(base);
    const arcCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.04, 0),
      new THREE.Vector3(0.08, 1.55, 0),
      new THREE.Vector3(0.62, 2.48, 0),
      new THREE.Vector3(1.52, 2.52, 0),
      new THREE.Vector3(1.88, 2.18, 0)
    ]);
    const stem = new THREE.Mesh(new THREE.TubeGeometry(arcCurve, 24, 0.014, 8, false), matBlackSteel);
    stem.castShadow = !isLowEnd; g.add(stem);
    const drum = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 0.30, 22, 1, true), matAmberShade);
    drum.position.set(1.88, 2.02, 0); g.add(drum);
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.065, 10, 8), matWarmBulb);
    bulb.position.set(1.88, 2.02, 0); g.add(bulb);
    const sp = new THREE.Sprite(matBulbHalo);
    sp.position.set(1.88, 1.98, 0); sp.scale.set(1.05, 1.05, 1); g.add(sp);
    if (withLight) {
      const pt = new THREE.PointLight(0xffcb84, 12.5, 12.5, 1.75);
      pt.position.set(1.88, 1.92, 0);
      g.add(pt);
    }
    scene.add(g);
  }

  // Tableaux de musée réels (Domaine Public) dans cadres galerie sobres + liseuse LED chaude
  const artTexCache = GALLERY_ARTWORKS.map((url) => {
    const t = texLoader.load(url);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = maxAniso;
    return t;
  });

  function addFramedArtwork(x, y, z, w, h, ry, variant) {
    const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry;
    const frame = new THREE.Mesh(new THREE.BoxGeometry(w + 0.14, h + 0.14, 0.075), matBlackSteel);
    frame.castShadow = !isLowEnd; g.add(frame);
    const matBoard = new THREE.Mesh(new THREE.PlaneGeometry(w + 0.02, h + 0.02), matArchivalPaper);
    matBoard.position.z = 0.040; g.add(matBoard);
    const artTex = artTexCache[variant % artTexCache.length];
    const canvasMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(w - 0.16, h - 0.16),
      new THREE.MeshStandardMaterial({ map: artTex, roughness: 0.68, metalness: 0.02 })
    );
    canvasMesh.position.z = 0.044; g.add(canvasMesh);
    const lampBar = new THREE.Mesh(new THREE.BoxGeometry(w * 0.40, 0.038, 0.14), matBlackSteel);
    lampBar.position.set(0, h * 0.5 + 0.16, 0.09); g.add(lampBar);
    const lampGlow = new THREE.Mesh(new THREE.BoxGeometry(w * 0.34, 0.02, 0.05), matWarmBulb);
    lampGlow.position.set(0, h * 0.5 + 0.138, 0.115); g.add(lampGlow);
    scene.add(g);
  }

  // --- ZONE 1 : GRANDE NEF BRUTALISTE — TABLE D'ARCHITECTE MONOLITHE + 4 CHAISES DESIGN .GLB (#station-5) ---
  const hallRug = new THREE.Mesh(
    new THREE.PlaneGeometry(5.2, 7.6),
    new THREE.MeshStandardMaterial({ map: createPlushRugTexture('indigo'), normalMap: fabricNor, roughness: 0.92 })
  );
  hallRug.rotation.x = -Math.PI / 2;
  hallRug.position.set(-0.35, 0.015, -5.8);
  hallRug.receiveShadow = true;
  scene.add(hallRug);

  // Table monolithe noyer foncé chanfreiné + piètements architecturaux symétriques
  const tableSlab = new THREE.Mesh(createBeveledSlabGeo(1.96, 0.14, 5.6, 0.022), matDarkWood);
  tableSlab.position.set(-0.35, 0.78, -5.8);
  tableSlab.castShadow = !isLowEnd; tableSlab.receiveShadow = !isLowEnd; scene.add(tableSlab);
  addBox(1.10, 0.72, 0.24, matDarkWood, -0.35, 0.36, -3.8, { cast: true });
  addBox(1.10, 0.72, 0.24, matDarkWood, -0.35, 0.36, -7.8, { cast: true });

  // Ensemble cohérent de chaises réelles .glb tournées vers la table monolithe (local +Z = face avant -> ry = -PI/2 à droite, +PI/2 à gauche)
  addBlueMidCenturyChair(-0.35, 0, -2.62, Math.PI);
  addDiningChair( 1.02, 0, -4.55, -Math.PI / 2);
  addDiningChair( 1.02, 0, -7.05, -Math.PI / 2);
  addDiningChair(-1.72, 0, -4.55,  Math.PI / 2);
  addDiningChair(-1.72, 0, -7.05,  Math.PI / 2);

  // Dossier d'architecte A2 + règle alu + presse-papier laiton posés à plat sur la table
  addBox(1.62, 0.014, 1.00, matArchivalPaper, -0.35, 0.868, -5.75, { rx: 0.045 });
  addBox(1.60, 0.006, 0.98, matPillowLinen, -0.33, 0.851, -5.77, { ry: -0.02 });
  addBox(0.055, 0.016, 0.54, matBrushedAlu, 0.52, 0.858, -5.75, { ry: 0.06 });
  const paperweight = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.048, 0.038, 18), matBrass); paperweight.position.set(-1.20, 0.87, -5.32); scene.add(paperweight);
  const pen = new THREE.Mesh(new THREE.CylinderGeometry(0.007, 0.007, 0.20, 8), matBlueLeather); pen.rotation.z = Math.PI / 2; pen.rotation.y = -0.22; pen.position.set(0.18, 0.858, -5.12); scene.add(pen);
  const vase = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.105, 0.34, 14), matStonePot); vase.position.set(-0.88, 1.02, -7.45); scene.add(vase);

  // Grand espace négatif brutaliste dans la nef (zéro meuble orphelin) + Hokusai mur Est + 2 suspensions allumées
  addFramedArtwork(13.92, 2.35, -3.2, 2.35, 1.85, -Math.PI / 2, 0); // Hokusai — La Grande Vague
  addIndustrialPendant(-0.35, ridgeY, 3.85, -4.4);
  addIndustrialPendant(-0.35, ridgeY, 3.85, -7.2);
  const hallPendantLight = new THREE.PointLight(0xffd49a, 14.5, 14.5, 1.72);
  hallPendantLight.position.set(-0.35, 3.30, -5.8);
  scene.add(hallPendantLight);

  // Végétation architecturale ancrée près des poteaux porteurs
  addIndoorTree(-4.6, 0, -4.4, 1.40);
  addPottedPalm(-5.0, 0, 1.0, 1.12);
  addIndoorTree(3.2, 0, -0.8, 1.02);

  // --- ZONE 2 : ALCÔVE GALERIE EST — ÉCRAN STUDIO 65" + COIN LECTURE COHÉRENT (#station-cert) ---
  // Salon d'écoute/lecture cohérent : 2 fauteuils mid-century .glb orientés face à la table ronde marbre (11.4, -14.4)
  addBlueMidCenturyChair(10.6, 0, -15.4,  0.67);
  addBlueMidCenturyChair(12.2, 0, -15.6, -0.59);
  glbPlacements.coffee_table_round_01.push({ x: 11.4, y: 0, z: -14.4, targetHeight: 0.46, ry: 0, cast: !isLowEnd });
  addContactShadow(11.4, 0, -14.4, 1.05, 1.05);
  addIndoorTree(12.8, 0, -6.2, 1.05);
  addPottedPalm(12.8, 0, -17.2, 1.10);

  // Châssis écran mural studio 65" aluminium anodisé chanfreiné + entretoises inox + 3 spots LED sobres
  const wallDisplayBody = new THREE.Mesh(createRoundedBoxGeo(3.72, 2.34, 0.065, 0.04, 0.012), matSpaceSilver);
  wallDisplayBody.rotation.y = -Math.PI / 2;
  wallDisplayBody.position.set(13.92, 2.15, -11.9);
  wallDisplayBody.castShadow = !isLowEnd;
  scene.add(wallDisplayBody);
  const wallDisplayGlass = new THREE.Mesh(new THREE.PlaneGeometry(3.60, 2.22), matDarkScreen);
  wallDisplayGlass.rotation.y = -Math.PI / 2;
  wallDisplayGlass.position.set(13.882, 2.15, -11.9);
  scene.add(wallDisplayGlass);
  [[-1.78, 1.08], [1.78, 1.08], [-1.78, -1.08], [1.78, -1.08]].forEach(([bz, by]) => {
    const bolt = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.10, 10), matChromeStand);
    bolt.rotation.z = Math.PI / 2; bolt.position.set(13.96, 2.15 + by, -11.9 + bz); scene.add(bolt);
  });
  [-9.8, -11.9, -14.0].forEach((sz) => {
    addBox(0.16, 0.24, 0.14, matBlackSteel, 13.90, 3.56, sz);
    const glow = new THREE.Mesh(new THREE.SphereGeometry(0.048, 10, 8), matWarmBulb); glow.position.set(13.86, 3.43, sz); scene.add(glow);
    addBulbHalo(13.84, 3.42, sz, 0.42);
  });
  addBox(0.48, 0.30, 16.0, matPatinaSteel, 10.2, 3.76, -12.0);

  // --- ZONE 3 : MEZZANINE BUREAU D'ARCHITECTE — STUDIO DISPLAY 32" + LAMPE ARTICULÉE .GLB (#station-4) ---
  const deskY = MEZZ_Y + 0.80;
  addBox(1.36, 0.08, 3.9, matDarkWood, 9.62, MEZZ_Y + 0.76, -15.5, { cast: true });
  addBox(0.08, 0.74, 1.12, matBlackSteel, 9.62, MEZZ_Y + 0.37, -13.75);
  addBox(0.08, 0.74, 1.12, matBlackSteel, 9.62, MEZZ_Y + 0.37, -17.25);
  addBox(0.56, 0.010, 1.55, matPillowCharcoal, 9.26, deskY + 0.005, -15.5);
  const kbBase = new THREE.Mesh(createRoundedBoxGeo(0.46, 0.014, 0.17, 0.012, 0.003), matSpaceSilver);
  kbBase.rotation.y = -Math.PI / 2; kbBase.position.set(9.26, deskY + 0.014, -15.55); scene.add(kbBase);
  const kbTop = new THREE.Mesh(new THREE.PlaneGeometry(0.44, 0.155), matMagicKb);
  kbTop.rotation.x = -Math.PI / 2; kbTop.rotation.z = -Math.PI / 2;
  kbTop.position.set(9.26, deskY + 0.022, -15.55); scene.add(kbTop);
  const padMesh = new THREE.Mesh(createRoundedBoxGeo(0.15, 0.012, 0.13, 0.01, 0.002), matSpaceSilver);
  padMesh.rotation.y = -Math.PI / 2; padMesh.position.set(9.26, deskY + 0.016, -15.08); scene.add(padMesh);
  const standFoot = new THREE.Mesh(createRoundedBoxGeo(0.38, 0.014, 0.30, 0.02, 0.003), matSpaceSilver);
  standFoot.position.set(9.80, deskY + 0.01, -15.5); standFoot.castShadow = !isLowEnd; scene.add(standFoot);
  addBox(0.022, 0.62, 0.24, matSpaceSilver, 9.88, deskY + 0.32, -15.5, { cast: true });
  const studioDisplayShell = new THREE.Mesh(createRoundedBoxGeo(1.82, 1.17, 0.042, 0.028, 0.008), matSpaceSilver);
  studioDisplayShell.rotation.y = -Math.PI / 2;
  studioDisplayShell.position.set(9.756, 5.96, -15.5);
  studioDisplayShell.castShadow = !isLowEnd;
  scene.add(studioDisplayShell);
  const monitorGlass = new THREE.Mesh(new THREE.PlaneGeometry(1.78, 1.13), matDarkScreen);
  monitorGlass.rotation.y = -Math.PI / 2;
  monitorGlass.position.set(9.732, 5.96, -15.5);
  scene.add(monitorGlass);

  // Accessoires cohérents de bureau : vraie lampe d'architecte articulée .glb + rouleau de plans + fauteuil centré devant l'écran
  const planRoll = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.048, 0.86, 12), matPillowLinen); planRoll.rotation.x = Math.PI / 2; planRoll.position.set(9.78, deskY + 0.048, -14.1); scene.add(planRoll);
  glbPlacements.desk_lamp_arm_01.push({ x: 9.62, y: deskY + 0.004, z: -16.82, targetHeight: 0.72, ry: 0.65, cast: !isLowEnd });
  addBulbHalo(9.46, deskY + 0.56, -16.65, 0.45);
  const deskLampLight = new THREE.PointLight(0xffd69c, 6.5, 7.5, 1.8);
  deskLampLight.position.set(9.42, deskY + 0.62, -16.45);
  scene.add(deskLampLight);
  addBlueMidCenturyChair(8.38, MEZZ_Y, -15.5, Math.PI / 2);
  addFramedArtwork(13.92, MEZZ_Y + 2.5, -14.4, 1.75, 2.20, -Math.PI / 2, 4); // Hilma af Klint — Le Cygne n°17
  addFramedArtwork(13.92, MEZZ_Y + 2.5, -18.8, 2.25, 1.80, -Math.PI / 2, 5); // Van Gogh — La Nuit étoilée
  addPottedPalm(12.4, MEZZ_Y, -12.0, 1.05);

  // --- ZONE 4 : SALON BRUTALISTE OUEST — 2 VRAIS CANAPÉS .GLB EN L + TABLE BASSE .GLB + OLED TRÉPIED (#station-3) ---
  const DAIS_Y = 0.42;
  addBox(8.4, DAIS_Y, 13.6, matMezzConcrete, -9.8, DAIS_Y * 0.5, -21.8, { tile: 4.0, cast: true, recv: true });
  addBox(0.06, 0.04, 13.6, matBlackSteel, -5.62, DAIS_Y - 0.01, -21.8);
  // UN seul grand tapis vintage sauge unifiant l'ensemble du salon sur l'estrade (zéro tapis/canapé orphelin hors estrade)
  const salonRug = new THREE.Mesh(
    new THREE.PlaneGeometry(6.0, 5.4),
    new THREE.MeshStandardMaterial({ map: createPlushRugTexture('sage'), normalMap: fabricNor, roughness: 0.94 })
  );
  salonRug.rotation.x = -Math.PI / 2;
  salonRug.position.set(-9.9, DAIS_Y + 0.018, -22.5);
  salonRug.receiveShadow = true;
  scene.add(salonRug);

  // Salon brutaliste unifié : 4 fauteuils design mid-century .glb bleu indigo orientés vers la table basse (-9.8, -22.4)
  addBlueMidCenturyChair(-10.55, DAIS_Y, -24.45,  0.34);
  addBlueMidCenturyChair(-8.95,  DAIS_Y, -24.45, -0.38);
  addBlueMidCenturyChair(-12.05, DAIS_Y, -22.95,  1.33);
  addBlueMidCenturyChair(-12.05, DAIS_Y, -21.35,  2.01);
  glbPlacements.modern_coffee_table_01.push({ x: -9.8, y: DAIS_Y, z: -22.4, targetWidth: 1.50, ry: 0.04, cast: !isLowEnd });
  addContactShadow(-9.8, DAIS_Y + 0.02, -22.4, 1.85, 1.25);
  // Lampadaire arc ancré proprement dans l'angle derrière le L des canapés (zéro collision)
  addArchedFloorLamp(-12.45, DAIS_Y, -24.65, -0.78, true);

  // Écran OLED galerie ultra-fin sur trépied sculptural chrome brossé face au salon
  const tvGroup = new THREE.Group(); tvGroup.position.set(-10.1, DAIS_Y, -19.8); tvGroup.rotation.y = 0.58;
  const tvChassis = new THREE.Mesh(createRoundedBoxGeo(2.68, 1.52, 0.036, 0.025, 0.007), matBlackSteel);
  tvChassis.position.set(0, 1.56, -0.012); tvChassis.castShadow = !isLowEnd; tvGroup.add(tvChassis);
  const tvGlass = new THREE.Mesh(new THREE.PlaneGeometry(2.62, 1.46), matDarkScreen);
  tvGlass.position.set(0, 1.56, 0.008); tvGroup.add(tvGlass);
  const tvMast = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.032, 1.48, 14), matChromeStand);
  tvMast.position.set(0, 0.82, -0.04); tvMast.castShadow = !isLowEnd; tvGroup.add(tvMast);
  [0, (Math.PI * 2) / 3, (Math.PI * 4) / 3].forEach((a) => {
    const legCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.34, -0.04),
      new THREE.Vector3(Math.sin(a) * 0.24, 0.08, -0.04 + Math.cos(a) * 0.24),
      new THREE.Vector3(Math.sin(a) * 0.58, 0.018, -0.04 + Math.cos(a) * 0.58)
    ]);
    const leg = new THREE.Mesh(new THREE.TubeGeometry(legCurve, 10, 0.018, 10, false), matChromeStand);
    leg.castShadow = !isLowEnd; tvGroup.add(leg);
  });
  scene.add(tvGroup);

  addIndoorTree(-12.8, DAIS_Y, -16.8, 1.18);
  addPottedPalm(-12.8, DAIS_Y, -26.4, 1.24);

  // --- ZONE 5 : GALERIE MONUMENTALE NORD — VOYAGES & CHEFS-D'ŒUVRE DOMAINE PUBLIC (#station-2) ---
  const northFrame = new THREE.Mesh(createRoundedBoxGeo(5.14, 3.12, 0.14, 0.03, 0.014), matBlackSteel);
  northFrame.position.set(0.0, 2.22, -33.94); northFrame.castShadow = !isLowEnd; scene.add(northFrame);
  const northSlate = new THREE.Mesh(new THREE.BoxGeometry(4.86, 2.88, 0.08), matDarkScreen);
  northSlate.position.set(0.0, 2.22, -33.89); scene.add(northSlate);
  [-1.6, 0.0, 1.6].forEach((gx) => {
    addBox(0.44, 0.045, 0.22, matBlackSteel, gx, 3.88, -33.76);
    const gBulb = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.022, 0.055), matWarmBulb); gBulb.position.set(gx, 3.848, -33.70); scene.add(gBulb);
    addBulbHalo(gx, 3.82, -33.68, 0.52);
  });
  addFramedArtwork(-4.65, 2.22, -33.92, 2.15, 1.72, 0, 0); // Katsushika Hokusai — La Grande Vague (1831)
  addFramedArtwork( 4.65, 2.22, -33.92, 1.85, 1.85, 0, 1); // Piet Mondrian — Composition II (1930)
  // Banc de musée sobre centré face aux œuvres (suppression des cubes-sculptures "Minecraft" sur socles !)
  const galleryBenchTop = new THREE.Mesh(createBeveledSlabGeo(2.8, 0.10, 0.72, 0.018), matTogoIndigo);
  galleryBenchTop.position.set(0.0, 0.45, -30.5); galleryBenchTop.castShadow = !isLowEnd; scene.add(galleryBenchTop);
  addBox(0.08, 0.40, 0.62, matBlackSteel, -1.15, 0.20, -30.5);
  addBox(0.08, 0.40, 0.62, matBlackSteel,  1.15, 0.20, -30.5);
  addPottedPalm(-4.6, 0, -31.2, 1.12);
  addPottedPalm( 4.6, 0, -31.2, 1.12);

  // --- ZONE 6 : PASSERELLE NORD — CONSOLE NOYER & MACBOOK PRO 16" (#station-6 Contact & CV) ---
  addFramedArtwork(-2.8, MEZZ_Y + 2.45, -33.92, 2.45, 1.82, 0, 2); // Wassily Kandinsky — Composition VIII (1923)
  addFramedArtwork( 2.8, MEZZ_Y + 2.45, -33.92, 2.05, 2.45, 0, 3); // Kazimir Malevich — Composition suprématiste (1916)
  // Composition symétrique épurée (fin des chaises isolées sans table !)
  addPottedPalm(-3.8, MEZZ_Y, -27.2, 1.05);
  addIndoorTree( 3.8, MEZZ_Y, -27.2, 0.92);

  const consoleTopY = 5.145;
  const consoleSlab = new THREE.Mesh(createBeveledSlabGeo(2.85, 0.07, 1.62, 0.015), matWarmWalnut);
  consoleSlab.position.set(0.0, consoleTopY - 0.035, -27.05);
  consoleSlab.castShadow = !isLowEnd; consoleSlab.receiveShadow = !isLowEnd; scene.add(consoleSlab);
  addBox(0.06, 0.71, 1.38, matBlackSteel, -1.24, MEZZ_Y + 0.355, -27.05);
  addBox(0.06, 0.71, 1.38, matBlackSteel,  1.24, MEZZ_Y + 0.355, -27.05);

  // MacBook Pro 16" Unibody Space Silver
  const mbLidShell = new THREE.Mesh(createRoundedBoxGeo(1.68, 1.11, 0.022, 0.042, 0.005), matSpaceSilver);
  mbLidShell.rotation.order = 'YXZ';
  mbLidShell.rotation.set(-0.34, Math.PI, 0);
  mbLidShell.position.set(0.0, 5.702, -26.364);
  mbLidShell.castShadow = !isLowEnd;
  scene.add(mbLidShell);
  const mbBezelGlass = new THREE.Mesh(new THREE.PlaneGeometry(1.63, 1.07), matDarkScreen);
  mbBezelGlass.rotation.order = 'YXZ';
  mbBezelGlass.rotation.set(-0.34, Math.PI, 0);
  mbBezelGlass.position.set(0.0, 5.706, -26.379);
  scene.add(mbBezelGlass);
  const mbHinge = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 1.24, 12), matBlackSteel);
  mbHinge.rotation.z = Math.PI / 2;
  mbHinge.position.set(0.0, consoleTopY + 0.024, -26.575);
  scene.add(mbHinge);
  const mbBase = new THREE.Mesh(createRoundedBoxGeo(1.68, 0.028, 1.12, 0.042, 0.006), matSpaceSilver);
  mbBase.position.set(0.0, consoleTopY + 0.014, -27.13);
  mbBase.castShadow = !isLowEnd; mbBase.receiveShadow = !isLowEnd;
  scene.add(mbBase);
  const mbDeck = new THREE.Mesh(new THREE.PlaneGeometry(1.62, 1.08), matMacBookDeck);
  mbDeck.rotation.x = -Math.PI / 2;
  mbDeck.rotation.z = Math.PI;
  mbDeck.position.set(0.0, consoleTopY + 0.0295, -27.13);
  scene.add(mbDeck);

  const brassPen = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.22, 8), matBrass);
  brassPen.rotation.z = Math.PI / 2; brassPen.rotation.y = 0.28; brassPen.position.set(1.06, consoleTopY + 0.008, -27.02); scene.add(brassPen);
  addBox(0.18, 0.028, 0.24, matTogoIndigo, -1.08, consoleTopY + 0.014, -27.08, { ry: -0.14 });

  // Ombres de contact calées exactement sous chaque meuble réel (zéro ombre orpheline)
  addContactShadow(-0.35, 0.016, -5.8, 2.55, 6.20);
  addContactShadow(9.62, MEZZ_Y, -15.5, 1.80, 4.35);
  addContactShadow(-10.1, DAIS_Y + 0.016, -19.8, 1.55, 1.55, 0.58);
  addContactShadow(0.0, 0, -30.5, 3.20, 1.15);
  addContactShadow(0.0, MEZZ_Y, -27.05, 3.15, 1.85);

  // Compilation des géométries statiques fusionnées (mergeGeometries -> divise les draw calls béton/bois par 10)
  staticMergeBuckets.forEach((bucket) => {
    if (!bucket.geos.length) return;
    const merged = mergeGeometries(bucket.geos, false);
    bucket.geos.forEach((g) => g.dispose());
    if (!merged) return;
    const mesh = new THREE.Mesh(merged, bucket.mat);
    mesh.castShadow = bucket.cast;
    mesh.receiveShadow = bucket.recv;
    scene.add(mesh);
  });

  // Chargement réel des 6 modèles .glb compressés (Draco + WebP) via GLTFLoader + Box3 auto-fit (Ch. 06)
  const dracoLoader = new DRACOLoader(loadManager);
  dracoLoader.setDecoderPath('./js/vendor/three/draco/');
  const gltfLoader = new GLTFLoader(loadManager);
  gltfLoader.setDRACOLoader(dracoLoader);

  // Recolorisation chirurgicale du cuir/tissu d'assise en bleu électrique #2F00FF (préserve le bois)
  function tintUpholsteryTextureToCobalt(mat, mode) {
    if (!mat || !mat.map || !mat.map.image) return;
    const img = mat.map.image;
    const w = img.width || 512, h = img.height || 512;
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    const ctx = c.getContext('2d');
    ctx.drawImage(img, 0, 0, w, h);
    const id = ctx.getImageData(0, 0, w, h);
    const d = id.data;
    for (let i = 0; i < d.length; i += 4) {
      const r = d[i], g = d[i + 1], b = d[i + 2];
      const max = Math.max(r, g, b), min = Math.min(r, g, b);
      const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
      const sat = max > 0 ? (max - min) / max : 0;
      // Sofa_01 : tissu neutre (sat < 0.28) -> bleu indigo profond (laisse le bois naturel)
      // mid_century_lounge_chair : cuir cognac (sat > 0.18, r > b*1.18) -> bleu indigo profond (laisse le pied chromé)
      const isLeather = mode === 'sofa'
        ? (sat < 0.28)
        : (sat > 0.18 && r > b * 1.18);
      if (isLeather) {
        // Teinte bleu indigo architectural profond (cohérent tapis velours & Togo réf. Photo 1 & 2)
        const shade = clamp(0.32 + lum * 1.25, 0.22, 1.08);
        d[i]     = clamp(Math.round(38 * shade), 0, 255);
        d[i + 1] = clamp(Math.round(62 * shade), 0, 255);
        d[i + 2] = clamp(Math.round(118 * shade), 0, 255);
      }
    }
    ctx.putImageData(id, 0, 0);
    const newTex = new THREE.CanvasTexture(c);
    newTex.colorSpace = THREE.SRGBColorSpace;
    newTex.flipY = mat.map.flipY;
    newTex.wrapS = mat.map.wrapS;
    newTex.wrapT = mat.map.wrapT;
    newTex.anisotropy = maxAniso;
    mat.map.dispose();
    mat.map = newTex;
    mat.needsUpdate = true;
  }

  function mountGlbAsset(name, tintMode) {
    const items = glbPlacements[name];
    if (!items || !items.length) return;
    gltfLoader.load(
      `models/${name}.glb`,
      (gltf) => {
        const root = gltf.scene;
        const box = new THREE.Box3().setFromObject(root);
        const size = box.getSize(new THREE.Vector3());
        const center = box.getCenter(new THREE.Vector3());
        if (size.y <= 0.0001) return;

        // Préparation unique des matériaux partagés (anisotropie + teinte bleu #2F00FF sur mobilier)
        const touchedMats = new Set();
        root.traverse((obj) => {
          if (obj.isMesh && obj.material) {
            const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
            mats.forEach((m) => {
              if (touchedMats.has(m)) return;
              touchedMats.add(m);
              if (m.map) m.map.anisotropy = maxAniso;
              if (tintMode) tintUpholsteryTextureToCobalt(m, tintMode);
              if (name === 'hanging_industrial_lamp' && m.emissive) {
                m.emissiveIntensity = Math.min(m.emissiveIntensity || 1.2, 1.4);
              }
            });
          }
        });

        items.forEach((p) => {
          const clone = root.clone(true);
          const s = p.targetWidth
            ? p.targetWidth / Math.max(0.01, Math.max(size.x, size.z))
            : (p.targetHeight || 1.0) / size.y;
          clone.scale.setScalar(s);
          // Recentrage X/Z exact + base posée au millimètre sur Y=0 (Ch. 06 Box3 auto-fit)
          clone.position.set(-center.x * s, -box.min.y * s, -center.z * s);
          clone.traverse((obj) => {
            if (obj.isMesh) {
              obj.castShadow = !!p.cast && !isLowEnd;
              obj.receiveShadow = !isLowEnd;
            }
          });
          const holder = new THREE.Group();
          holder.position.set(p.x, p.y, p.z);
          holder.rotation.y = p.ry || 0;
          holder.add(clone);
          scene.add(holder);
        });
        if (!isLowEnd) renderer.shadowMap.needsUpdate = true;
      },
      undefined,
      (err) => console.warn(`[Warehouse3D] GLB load failed (${name}):`, err)
    );
  }

  mountGlbAsset('potted_plant_01', null);
  mountGlbAsset('potted_plant_02', null);
  mountGlbAsset('mid_century_lounge_chair', 'chair');
  mountGlbAsset('dining_chair_02', null);
  mountGlbAsset('hanging_industrial_lamp', null);
  mountGlbAsset('modern_coffee_table_01', null);
  mountGlbAsset('coffee_table_round_01', null);
  mountGlbAsset('desk_lamp_arm_01', null);

  // Compilation des InstancedMesh (boîtes uniformes, ombres de contact -> < 80 draw calls total)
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

  // Ch. 07 — Éclairage brutaliste sculptural : lumière rasante haute-contraste + HDRI (ombres profondes, zéro effet plat)
  scene.add(new THREE.HemisphereLight(0xf4f4f2, 0x2d2c29, isLowEnd ? 0.56 : 0.40));
  const keyLight = new THREE.DirectionalLight(0xfbfaf6, isLowEnd ? 2.65 : 3.35);
  keyLight.position.set(-19.0, 17.5, -1.5); keyLight.target.position.set(2.0, 0.0, -14.0); scene.add(keyLight.target);
  if (!isLowEnd) {
    keyLight.castShadow = true;
    const shadowSize = window.innerWidth <= 768 ? 1024 : 2048;
    keyLight.shadow.mapSize.set(shadowSize, shadowSize);
    keyLight.shadow.camera.near = 4; keyLight.shadow.camera.far = 60;
    keyLight.shadow.camera.left = -22; keyLight.shadow.camera.right = 22;
    keyLight.shadow.camera.top = 24; keyLight.shadow.camera.bottom = -24;
    keyLight.shadow.bias = -0.0005; keyLight.shadow.normalBias = 0.025;
  }
  scene.add(keyLight);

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
  if (isParcoursSubpage && new URLSearchParams(window.location.search).get('embed') === '1') {
    document.body.classList.add('wh-embed-mode');
    return;
  }
  const stageEl = document.getElementById('stage');
  const stations = Array.from(document.querySelectorAll('.station'));
  if (!isParcoursSubpage && !stations.length) return;

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let renderer = null;
  let threeCtx = null;

  // Boîte réelle rendue du canvas (gère 100lvh / safe-area / barre dynamique Safari iOS sans décalage)
  const getViewportSize = () => {
    const rect = canvas.getBoundingClientRect();
    const w = Math.max(1, Math.round(rect.width || window.innerWidth));
    const h = Math.max(1, Math.round(rect.height || window.innerHeight));
    return { w, h };
  };
  const isCompactUI = () => getViewportSize().w <= SPATIAL_BREAKPOINT;
  const isPortrait = () => {
    const { w, h } = getViewportSize();
    return (w / h) < 0.85;
  };
  const getPortraitStrength = () => {
    const { w, h } = getViewportSize();
    return clamp((1.12 - w / h) / 0.66, 0, 1);
  };
  // Ch. 12 Règle 3 : Cadrage photographe (FOV serré 38° desktop / 58° portrait) + compensation exacte des distances de lecture
  const computeLegacyFov = () => {
    const { w, h } = getViewportSize();
    const aspect = w / h;
    return aspect >= 1.1 ? 50 : clamp(50 + (1.1 - aspect) * 28, 50, 68);
  };
  const computeResponsiveFov = () => {
    const { w, h } = getViewportSize();
    const aspect = w / h;
    return aspect >= 1.1 ? 38 : clamp(38 + (1.1 - aspect) * 32, 38, 58);
  };
  const getFovComp = () => {
    const oldF = computeLegacyFov();
    const newF = computeResponsiveFov();
    return Math.tan(THREE.MathUtils.degToRad(oldF * 0.5)) / Math.tan(THREE.MathUtils.degToRad(newF * 0.5));
  };
  const getActiveCssScale = () => (isPortrait() ? CSS_SCALE_PORTRAIT : CSS_SCALE_DESKTOP);
  const getSpecCssSize = (spec) => (isPortrait() ? { w: spec.pW, h: spec.pH } : { w: spec.cssW, h: spec.cssH });

  // Mode 3D intégral actif sur PC ET mobile dès que WebGL est prêt (zéro fallback 2D sur téléphone !)
  const isSpatialDesktop = () => !isParcoursSubpage && !!threeCtx;
  const isTouchDevice = () => window.matchMedia('(pointer: coarse)').matches || ('ontouchstart' in window && window.innerWidth <= 1024);
  const useNativeMobileScroll = () => isSpatialDesktop() && isTouchDevice();
  const getMaxNativeScroll = () => Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
  const scrollNativeToT = (tVal, immediate) => {
    const y = (clamp(tVal, 0, MAX_T) / MAX_T) * getMaxNativeScroll();
    window.scrollTo({ top: y, behavior: immediate ? 'auto' : 'smooth' });
  };
  let nativeTrackEl = null;
  function syncNativeMobileScroll() {
    const active = useNativeMobileScroll();
    document.documentElement.classList.toggle('wh-native-scroll', active);
    document.body.classList.toggle('wh-native-scroll', active);
    if (active && !nativeTrackEl) {
      nativeTrackEl = document.createElement('div');
      nativeTrackEl.className = 'wh-scroll-track';
      nativeTrackEl.setAttribute('aria-hidden', 'true');
      document.body.appendChild(nativeTrackEl);
    }
  }
  const getLang = () => (document.documentElement.lang === 'en' ? 'en' : 'fr');

  let targetT = 0;
  let curT = 0;
  let currentIndex = 0;
  let isOverview = false;
  let curHeadScale = 0.54;

  // Détection automatique des appareils peu puissants (Ch. 10 & 11) + anti-aliasing permanent sur mobile
  const lowCores = typeof navigator.hardwareConcurrency === 'number' && navigator.hardwareConcurrency <= 4;
  const lowMem = typeof navigator.deviceMemory === 'number' && navigator.deviceMemory <= 4;
  const isLowEnd = !!(reducedMotion || lowMem || (isCompactUI() && lowCores));

  // Antialias toujours actif + DPR >= 1.5 sur téléphone -> bords 3D nets, zéro crénelage
  const getMaxDpr = () => (isCompactUI() ? (isLowEnd ? 1.5 : 1.75) : 2);

  const emitProgress = (progress, stage) => {
    window.dispatchEvent(new CustomEvent('warehouse:progress', { detail: { progress, stage } }));
  };
  const emitReady = () => {
    if (window.__WAREHOUSE_READY__) return;
    window.__WAREHOUSE_READY__ = true;
    emitProgress(1.0, 'ready');
    window.dispatchEvent(new CustomEvent('warehouse:ready'));
  };

  if (!hasWebGL()) {
    document.body.classList.add('no-webgl');
    canvas.style.display = 'none';
    emitReady();
  } else {
    try {
      emitProgress(0.14, 'init');
      renderer = new THREE.WebGLRenderer({
        canvas,
        antialias: true,
        alpha: false,
        powerPreference: isLowEnd ? 'low-power' : 'high-performance'
      });
      const initVp = getViewportSize();
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, getMaxDpr()));
      renderer.setSize(initVp.w, initVp.h, false);
      // AgX Tone Mapping (Ch. 07) : préserve le vrai bleu électrique #2F00FF et le béton minéral gris-bleu
      renderer.toneMapping = THREE.AgXToneMapping !== undefined ? THREE.AgXToneMapping : THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.06;
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      if (!isLowEnd) {
        renderer.shadowMap.enabled = true;
        renderer.shadowMap.type = THREE.PCFSoftShadowMap;
        renderer.shadowMap.autoUpdate = false;
        renderer.shadowMap.needsUpdate = true;
      } else {
        renderer.shadowMap.enabled = false;
      }

      threeCtx = buildWarehouseHome(canvas, renderer, {
        isLowEnd,
        onProgress: emitProgress,
        onAssetsLoaded: () => {
          if (renderer && !isLowEnd) renderer.shadowMap.needsUpdate = true;
          requestAnimationFrame(() => requestAnimationFrame(emitReady));
        }
      });
      threeCtx.camera.fov = computeResponsiveFov();
      threeCtx.camera.aspect = initVp.w / initVp.h;
      threeCtx.camera.updateProjectionMatrix();
      window.__WAREHOUSE_STATS__ = () => ({
        calls: renderer.info.render.calls,
        triangles: renderer.info.render.triangles,
        geometries: renderer.info.memory.geometries,
        textures: renderer.info.memory.textures,
        fov: threeCtx.camera.fov
      });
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
      emitReady();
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

    const rect = canvas.getBoundingClientRect();
    const rw = Math.max(1, rect.width || window.innerWidth);
    const rh = Math.max(1, rect.height || window.innerHeight);
    rayNdc.x = ((clientX - rect.left) / rw) * 2 - 1;
    rayNdc.y = -((clientY - rect.top) / rh) * 2 + 1;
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
  let isCanvasInView = true;
  document.addEventListener('visibilitychange', () => {
    isTabVisible = !document.hidden;
    if (isTabVisible) lastTime = performance.now();
  });
  // Ch. 10 : pause automatique du rendu WebGL si le canvas sort du viewport
  if ('IntersectionObserver' in window) {
    const canvasIo = new IntersectionObserver((entries) => {
      isCanvasInView = !!(entries[0] && entries[0].isIntersecting);
      if (isCanvasInView) lastTime = performance.now();
    }, { threshold: 0.01 });
    canvasIo.observe(canvas);
  }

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
      curT = damp(curT, scrollT, 3.8, dt);

      sampleKeyframes(PARCOURS_KEYFRAMES, curT, pathPos, pathLook);
      curCamPos.x = damp(curCamPos.x, pathPos.x, 3.6, dt);
      curCamPos.y = damp(curCamPos.y, pathPos.y, 3.6, dt);
      curCamPos.z = damp(curCamPos.z, pathPos.z, 3.6, dt);
      curCamLook.x = damp(curCamLook.x, pathLook.x, 3.6, dt);
      curCamLook.y = damp(curCamLook.y, pathLook.y, 3.6, dt);
      curCamLook.z = damp(curCamLook.z, pathLook.z, 3.6, dt);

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
      const { w, h } = getViewportSize();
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
  const cssInitVp = getViewportSize();
  const cssCamera = new THREE.PerspectiveCamera(computeResponsiveFov(), cssInitVp.w / cssInitVp.h, 0.1 * CSS_SCALE_DESKTOP, 120 * CSS_SCALE_DESKTOP);
  const cssRenderer = new CSS3DRenderer();
  cssRenderer.setSize(cssInitVp.w, cssInitVp.h);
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
        const inner = el.querySelector('.station-inner');
        if (inner) { inner.style.transform = ''; inner.style.opacity = ''; }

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
  // LIGNE DE NAVIGATION BASSE ALIGNÉE + VUE [studio] (noms des sections uniquement)
  // --------------------------------------------------------------------------
  const dock = document.createElement('nav');
  dock.className = 'wh-dock';
  dock.setAttribute('aria-label', 'Navigation spatiale du studio');
  dock.innerHTML = `
    <div class="wh-dock-left">
      <span class="wh-dock-meta" id="whDockMeta">génie civil — nancy</span>
    </div>
    <div class="wh-dock-center">
      <button type="button" class="wh-step-btn" id="whPrevBtn" aria-label="Zone précédente">←</button>
      <button type="button" class="wh-depth-readout" id="whAxisReadout" aria-label="Ouvrir le plan du studio">hall · 1/7</button>
      <div class="wh-dock-nav" id="whDockNav"></div>
      <button type="button" class="wh-step-btn" id="whNextBtn" aria-label="Zone suivante">→</button>
    </div>
    <div class="wh-dock-right">
      <button type="button" class="wh-dock-cta" id="whDockCta">portfolio</button>
    </div>
  `;
  document.body.appendChild(dock);

  const dockNav = document.getElementById('whDockNav');
  const prevBtn = document.getElementById('whPrevBtn');
  const nextBtn = document.getElementById('whNextBtn');
  const axisReadout = document.getElementById('whAxisReadout');
  const dockMeta = document.getElementById('whDockMeta');
  const dockCta = document.getElementById('whDockCta');

  // Barre d'actions éditoriale Awwwards flottante (sans boîte, ligne unique, apparaît uniquement une fois la caméra posée sur la station)
  const contextBar = document.createElement('div');
  contextBar.className = 'wh-context-bar';
  contextBar.id = 'whContextBar';
  contextBar.setAttribute('aria-label', 'Actions de la section');
  document.body.appendChild(contextBar);
  let lastContextRoom = -1;
  let lastContextLang = '';
  let contextSettled = false;

  function buildCtxItem(tag, attrs, label, idx, isPrimary = false) {
    const cls = `wh-ctx-btn${isPrimary ? ' is-primary' : ''}`;
    const delay = `${idx * 55}ms`;
    const dot = isPrimary ? '<span class="wh-ctx-dot" aria-hidden="true"></span>' : '';
    const inner = `${dot}<span class="wh-ctx-roll"><span class="wh-ctx-text">${label}</span><span class="wh-ctx-text wh-ctx-clone" aria-hidden="true">${label}</span></span>`;
    return `<${tag} ${attrs} class="${cls}" style="--ctx-delay:${delay}">${inner}</${tag}>`;
  }

  function isStationSettled(idx, t, camPos) {
    if (!isSpatialDesktop() || isOverview || isSubpageOpen || idx < 1 || idx === 4 || idx === 5) return false;
    const room = ROOMS[idx];
    if (!room) return false;
    if (t < room.tStart - 0.35 || t > room.tEnd + 0.35) return false;
    if (Math.abs(targetT - curT) > 2.4) return false;
    const surf = cssSurfaces.find((s) => s.spec.index === idx);
    if (!surf || !surf.obj.visible) return false;
    const fade = typeof surf.spec.fadeAlpha === 'function' ? surf.spec.fadeAlpha(t) : 1;
    if (fade < 0.90) return false;
    if (camPos) {
      if (idx === 1 && camPos.z > -3.2) return false;
      if (idx === 2 && camPos.x < 5.0) return false;
      if (idx === 3 && (camPos.y < 5.45 || camPos.x < 4.8)) return false;
      if (idx === 6 && (camPos.z > -27.2 || camPos.y < 5.80)) return false;
    }
    return true;
  }

  function renderContextBar(force = false, settledOverride = null) {
    const lang = getLang();
    const en = lang === 'en';
    if (settledOverride !== null) contextSettled = settledOverride;
    const show = isSpatialDesktop() && !isOverview && !isSubpageOpen && contextSettled && currentIndex >= 1 && currentIndex !== 4 && currentIndex !== 5;
    if (!show) {
      contextBar.classList.remove('is-visible');
      return;
    }
    if (!force && lastContextRoom === currentIndex && lastContextLang === lang) {
      contextBar.classList.toggle('is-visible', !!contextBar.innerHTML.trim());
      return;
    }
    lastContextRoom = currentIndex;
    lastContextLang = lang;
    let html = '';
    if (currentIndex === 1) {
      html = buildCtxItem('button', 'type="button" data-ctx-subpage="parcours.html"', en ? 'education details ↗' : 'détails de la formation ↗', 0, true);
    } else if (currentIndex === 2) {
      html = [
        buildCtxItem('a', 'href="https://www.linkedin.com/in/victor-valroff-chhun/" target="_blank" rel="noopener noreferrer"', 'LinkedIn ↗', 0, true),
        buildCtxItem('a', 'href="https://www.credly.com/badges/759ff33b-3431-4287-a03f-d92544cf4570/public_url" target="_blank" rel="noopener noreferrer"', 'Credly ↗', 1, false),
        buildCtxItem('a', 'href="https://app.pix.fr/verification-certificat" target="_blank" rel="noopener noreferrer"', 'Pix ↗', 2, false)
      ].join('<span class="wh-ctx-sep" aria-hidden="true">/</span>');
    } else if (currentIndex === 3) {
      const labels = en ? ['01 build', '02 utility', '03 design', '04 civil'] : ['01 réal.', '02 utilité', '03 design', '04 génie civil'];
      html = labels.map((lb, idx) => buildCtxItem('button', `type="button" data-ctx-cad="${idx}"`, lb, idx, idx === 0)).join('');
    } else if (currentIndex === 6) {
      html = [
        buildCtxItem('a', 'href="VALROFF_Victor_CV.pdf" target="_blank" rel="noopener noreferrer"', en ? 'resume (PDF) ↗' : 'CV (PDF) ↗', 0, true),
        buildCtxItem('button', 'type="button" data-ctx-copy="victorvalroff@hotmail.com"', en ? 'copy email' : 'e-mail', 1, false),
        buildCtxItem('button', 'type="button" data-ctx-subpage="mentions-legales.html"', en ? 'legal' : 'mentions légales', 2, false)
      ].join('<span class="wh-ctx-sep" aria-hidden="true">/</span>');
    }
    contextBar.classList.remove('is-visible');
    contextBar.innerHTML = html;
    if (html) {
      void contextBar.offsetWidth;
      contextBar.classList.add('is-visible');
    }
  }

  contextBar.addEventListener('click', (e) => {
    const sub = e.target.closest('[data-ctx-subpage]');
    if (sub) {
      openSubpageOverlay(sub.dataset.ctxSubpage);
      return;
    }
    const cad = e.target.closest('[data-ctx-cad]');
    if (cad) {
      const stepIdx = Number(cad.dataset.ctxCad);
      const tPos = lerp(53.4, 68.8, stepIdx / 3);
      wheelVel = 0;
      targetT = tPos;
      if (useNativeMobileScroll()) scrollNativeToT(tPos, false);
      return;
    }
    const cp = e.target.closest('[data-ctx-copy]');
    if (cp) {
      const val = cp.dataset.ctxCopy;
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(val).catch(() => {});
      const texts = cp.querySelectorAll('.wh-ctx-text');
      const prev = texts.length ? texts[0].textContent : cp.textContent;
      const done = getLang() === 'en' ? 'copied ✓' : 'copié ✓';
      if (texts.length) texts.forEach((n) => { n.textContent = done; });
      else cp.textContent = done;
      setTimeout(() => {
        if (texts.length) texts.forEach((n) => { n.textContent = prev; });
        else cp.textContent = prev;
      }, 1600);
    }
  });

  const overview = document.createElement('div');
  overview.className = 'wh-overview';
  overview.id = 'whOverview';
  overview.setAttribute('role', 'dialog');
  overview.setAttribute('aria-modal', 'true');
  overview.setAttribute('aria-hidden', 'true');
  overview.innerHTML = `
    <div class="wh-overview-head">
      <h2 class="wh-overview-title" id="whOverviewTitle">Studio</h2>
      <div class="wh-overview-head-right">
        <span class="wh-overview-hint" id="whOverviewHint">Sélectionner une section · Échap pour fermer</span>
        <button type="button" class="wh-overview-close" id="whOverviewClose" aria-label="Fermer">×</button>
      </div>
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
    const closeEl = document.getElementById('whOverviewClose');
    if (titleEl) titleEl.textContent = 'Studio';
    if (hintEl) hintEl.textContent = isTouchDevice() ? '' : (en ? 'Select a section · Esc to close' : 'Sélectionner une section · Échap pour fermer');
    if (closeEl) closeEl.setAttribute('aria-label', en ? 'Close' : 'Fermer');
    if (atelierBtn) atelierBtn.textContent = isOverview ? (en ? 'close' : 'fermer') : 'studio';
    if (dockMeta) dockMeta.textContent = en ? 'civil engineering — nancy' : 'génie civil — nancy';
    if (dockCta) dockCta.textContent = 'portfolio';

    dockNav.innerHTML = ROOMS.map((r) => `
      <button type="button" class="wh-bay-btn${r.index === currentIndex ? ' is-active' : ''}" data-wh-goto="${r.index}">${en ? r.labelEn : r.labelFr}</button>
    `).join('');

    overviewGrid.innerHTML = ROOMS.map((r) => `
      <button type="button" class="wh-room-card${r.index === currentIndex ? ' is-current' : ''}" data-wh-enter="${r.index}">
        <span class="wh-room-card-name">${en ? r.titleEn : r.titleFr}</span>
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
    if (dockMeta) dockMeta.style.opacity = currentIndex === 0 ? '1' : '0.45';
    if (dockCta) {
      dockCta.style.opacity = currentIndex === 0 ? '1' : '0';
      dockCta.style.pointerEvents = currentIndex === 0 ? 'auto' : 'none';
    }
    if (prevBtn) prevBtn.disabled = currentIndex <= 0;
    if (nextBtn) nextBtn.disabled = currentIndex >= ROOMS.length - 1;

    dockNav.querySelectorAll('.wh-bay-btn').forEach((btn) => {
      btn.classList.toggle('is-active', Number(btn.dataset.whGoto) === currentIndex);
    });
    overviewGrid.querySelectorAll('.wh-room-card').forEach((card) => {
      card.classList.toggle('is-current', Number(card.dataset.whEnter) === currentIndex);
    });
    renderContextBar(false);
  }

  function setOverview(open) {
    isOverview = !!open;
    document.body.classList.toggle('warehouse-overview', isOverview);
    overview.classList.toggle('is-open', isOverview);
    overview.setAttribute('aria-hidden', isOverview ? 'false' : 'true');
    const en = getLang() === 'en';
    if (atelierBtn) atelierBtn.textContent = isOverview ? (en ? 'close' : 'fermer') : 'studio';
    renderContextBar(false);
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
      if (useNativeMobileScroll()) scrollNativeToT(targetT, !!options.immediate);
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
    if (useNativeMobileScroll()) scrollNativeToT(targetT, false);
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
    if (e.target.closest('#whDockCta')) { goToRoom(1); return; }
    if (e.target.closest('#whPrevBtn')) { goToRoom(currentIndex - 1); return; }
    if (e.target.closest('#whNextBtn')) { goToRoom(currentIndex + 1); return; }
    if (e.target.closest('#whAxisReadout')) {
      setOverview(!isOverview);
    }
  });

  overview.addEventListener('click', (e) => {
    if (e.target.closest('#whOverviewClose')) { setOverview(false); return; }
    const card = e.target.closest('[data-wh-enter]');
    if (card) { goToRoom(Number(card.dataset.whEnter)); return; }
    if (e.target === overview) setOverview(false);
  });

  if (atelierBtn) atelierBtn.addEventListener('click', () => setOverview(!isOverview));

  let isSubpageOpen = false;
  const subpageOverlay = document.createElement('div');
  subpageOverlay.className = 'wh-subpage-overlay';
  subpageOverlay.id = 'whSubpageOverlay';
  subpageOverlay.setAttribute('aria-hidden', 'true');
  subpageOverlay.innerHTML = '<iframe class="wh-subpage-frame" id="whSubpageFrame" title="Contenu détaillé"></iframe>';
  document.body.appendChild(subpageOverlay);
  const subpageFrame = document.getElementById('whSubpageFrame');
  let subpagePushedHistory = false;

  function openSubpageOverlay(rawHref) {
    try {
      const url = new URL(rawHref, window.location.href);
      if (url.origin !== window.location.origin) return false;
      url.searchParams.set('embed', '1');
      if (isOverview) setOverview(false);
      isSubpageOpen = true;
      subpageFrame.src = url.toString();
      subpageOverlay.classList.add('is-open');
      subpageOverlay.setAttribute('aria-hidden', 'false');
      document.body.classList.add('wh-subpage-active');
      if (!subpagePushedHistory) {
        history.pushState({ whSubpage: rawHref }, '', window.location.pathname + window.location.search + window.location.hash);
        subpagePushedHistory = true;
      }
      return true;
    } catch (_) {
      return false;
    }
  }

  function closeSubpageOverlay(fromPopstate = false) {
    if (!isSubpageOpen) return;
    isSubpageOpen = false;
    subpageOverlay.classList.remove('is-open');
    subpageOverlay.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('wh-subpage-active');
    lastTime = performance.now();
    setTimeout(() => { if (!isSubpageOpen && subpageFrame) subpageFrame.src = 'about:blank'; }, 260);
    if (!fromPopstate && subpagePushedHistory) {
      subpagePushedHistory = false;
      history.back();
    } else {
      subpagePushedHistory = false;
    }
  }

  window.addEventListener('message', (e) => {
    if (e.origin === window.location.origin && e.data === 'vvc:close-subpage') {
      closeSubpageOverlay(false);
    }
  });
  window.addEventListener('popstate', () => {
    if (isSubpageOpen) closeSubpageOverlay(true);
  });

  // Intercepte les liens vers les pages secondaires pour les ouvrir par-dessus le studio 3D (retour instantané sans rechargement !)
  document.addEventListener('click', (e) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    const link = e.target && e.target.closest ? e.target.closest('a[href]') : null;
    if (!link) return;
    const href = link.getAttribute('href') || '';
    if (/^(parcours|mentions-legales|politique-confidentialite|cgu)(\.html)?([?#].*)?$/i.test(href)) {
      if (openSubpageOverlay(href)) {
        e.preventDefault();
        e.stopPropagation();
      }
    }
  }, true);

  window.addEventListener('keydown', (e) => {
    const tag = (document.activeElement && document.activeElement.tagName) || '';
    if (tag === 'INPUT' || tag === 'TEXTAREA') return;
    if (isSubpageOpen) {
      if (e.key === 'Escape') { e.preventDefault(); closeSubpageOverlay(false); }
      return;
    }
    if (e.key === 'Escape' && isOverview) { e.preventDefault(); setOverview(false); return; }
    if (!isSpatialDesktop()) return;
    if (e.key === 'ArrowDown' || e.key === 'PageDown') { e.preventDefault(); goToRoom(currentIndex + 1); }
    else if (e.key === 'ArrowUp' || e.key === 'PageUp') { e.preventDefault(); goToRoom(currentIndex - 1); }
  });

  // Molette 100 % fluide par inertie cinématique (zéro blocage, zéro retour arrière forcé !)
  window.addEventListener(
    'wheel',
    (e) => {
      if (!isSpatialDesktop() || document.body.classList.contains('is-preloading') || isOverview || isSubpageOpen) return;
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

      // Glisse posée et cinématique : mouvements amples et fluides sans à-coup
      const impulse = pxDelta * (inStaticDwell ? 0.115 : 0.155);
      wheelVel = clamp(wheelVel + impulse, -40, 40);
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
      if (useNativeMobileScroll()) return;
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
      if (useNativeMobileScroll()) {
        if (!isOverview && !isSubpageOpen && !document.body.classList.contains('is-preloading')) {
          targetT = clamp((window.scrollY / getMaxNativeScroll()) * MAX_T, 0, MAX_T);
        }
        return;
      }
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
      if (bestIdx !== currentIndex) { currentIndex = bestIdx; syncDockState(); }
    },
    { passive: true }
  );

  const langObs = new MutationObserver(() => {
    renderSpatialUI();
    renderContextBar(true);
  });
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

    // 3. Occlusion géométrique stricte + allumage progressif de l'écran Manifeste
    cssSurfaces.forEach(({ spec, el, obj }) => {
      const canSee = isOverview ? spec.allowOverview : spec.isVisible(t, camPos);
      obj.visible = canSee;
      el.classList.toggle('is-hidden-3d', !canSee);
      const fade = (!isOverview && typeof spec.fadeAlpha === 'function') ? spec.fadeAlpha(t) : 1;
      el.style.opacity = canSee ? (isOverview ? '0.92' : fade.toFixed(3)) : '0';

      const isFocused = !isOverview && canSee && currentIndex === spec.index && fade > 0.35;
      const allowClick = !isOverview && canSee && (isFocused || currentIndex === 0);
      el.style.pointerEvents = allowClick ? 'auto' : 'none';
      el.classList.toggle('is-focused-object', isFocused);
    });

    // 4. Synchro continue des animations internes
    if (st5Grid) st5Grid.style.setProperty('--aw-line-p', clamp((t - 11.5) / 6.5, 0, 1).toFixed(3));

    if (window.CadManifestoController && typeof window.CadManifestoController.setProgress === 'function') {
      // Démarre l'animation Manifeste uniquement quand la caméra est bien posée face au Studio Display (t >= 53.2) et déroule 1,5x plus vite
      const camAtMonitor = camPos.y > 5.45 && camPos.x > 4.8;
      const cadP = camAtMonitor ? clamp((t - 53.2) / 16.0, 0, 1) : 0;
      window.CadManifestoController.setProgress(cadP);
      if (currentIndex === 3) {
        const activeStep = Math.min(3, Math.floor(cadP * 3.999));
        contextBar.querySelectorAll('[data-ctx-cad]').forEach((b) => {
          const isAct = Number(b.dataset.ctxCad) === activeStep;
          b.classList.toggle('is-primary', isAct);
          let dot = b.querySelector('.wh-ctx-dot');
          if (isAct && !dot) {
            dot = document.createElement('span');
            dot.className = 'wh-ctx-dot';
            dot.setAttribute('aria-hidden', 'true');
            b.insertBefore(dot, b.firstChild);
          } else if (!isAct && dot) {
            dot.remove();
          }
        });
      }
    }

    // N'affiche la barre d'actions Awwwards qu'une fois la caméra réellement posée face à l'écran actif
    renderContextBar(false, isStationSettled(currentIndex, t, camPos));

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
    if (!isTabVisible || !isCanvasInView || isSubpageOpen) return;

    const dt = lastTime ? Math.min((now - lastTime) / 1000, 0.08) : 0.016;
    lastTime = now;

    curPtr.x = damp(curPtr.x, pointer.x, 3.2, dt);
    curPtr.y = damp(curPtr.y, pointer.y, 3.2, dt);

    if (isSpatialDesktop()) {
      // Intégration fluide de l'inertie molette : glisse posée et cinématique
      if (Math.abs(wheelVel) > 0.015) {
        targetT = clamp(targetT + wheelVel * dt, 0, MAX_T);
        wheelVel *= Math.exp(-5.0 * dt);
        if (targetT <= 0 || targetT >= MAX_T) wheelVel = 0;
      } else {
        wheelVel = 0;
      }
      curT = damp(curT, targetT, 5.4, dt);
    } else {
      const maxDoc = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const mobT = clamp((window.scrollY / maxDoc) * MAX_T, 0, MAX_T);
      curT = damp(curT, mobT, 4.8, dt);
    }

    if (renderer && threeCtx) {
      sampleKeyframes(CAM_KEYFRAMES, curT, pathPos, pathLook, getPortraitStrength(), getFovComp());
      const desiredPos = isOverview ? OVERVIEW_CAM.pos : pathPos;
      const desiredLook = isOverview ? OVERVIEW_CAM.look : pathLook;

      const camSmooth = isOverview ? 3.2 : 4.8;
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
    const { w, h } = getViewportSize();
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
  syncNativeMobileScroll();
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
  let vpRaf = 0;
  const scheduleResize = () => {
    if (vpRaf) return;
    vpRaf = requestAnimationFrame(() => { vpRaf = 0; handleResize(); });
  };
  window.addEventListener('resize', scheduleResize, { passive: true });
  window.addEventListener('orientationchange', () => setTimeout(handleResize, 160), { passive: true });
  if (window.visualViewport) {
    window.visualViewport.addEventListener('resize', scheduleResize, { passive: true });
    window.visualViewport.addEventListener('scroll', scheduleResize, { passive: true });
  }
  // Recalibrage post-mount iOS Safari (100lvh stabilise parfois 1 frame après DOMContentLoaded)
  requestAnimationFrame(handleResize);
  requestAnimationFrame(tick);
});
