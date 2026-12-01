// testodyssee/js/horloge-anneau-vue.js — le dessin de la salle des piliers (horloge-anneau.js), en volumes : des piliers
// de pierre moussue qui montent du vide, les murs de l'anneau (bas du côté de la caméra), le mur en travers, la porte et
// l'ascenseur. Les textures sont peintes dans le code, en pixels.
import * as THREE from 'three';
import { planAnneau, WA, CA, R_IN, R_OUT, A0, murTravers } from './horloge-anneau.js';

const mat = (c) => new THREE.MeshBasicMaterial({ color: c });
/** une texture de 16 × 16 pixels peinte par f(ctx) */
function peinte(f, w = 16, h = 16) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  f(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.magFilter = THREE.NearestFilter; t.minFilter = THREE.NearestFilter; t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
/** le dessus d'un pilier : des pierres couvertes de mousse */
const DESSUS = () => peinte((g) => {
  g.fillStyle = '#4a6a3e'; g.fillRect(0, 0, 16, 16);
  const pierres = [[1, 1, 6, 5], [8, 1, 7, 4], [1, 7, 4, 4], [6, 6, 5, 5], [12, 6, 3, 5], [1, 12, 7, 3], [9, 12, 6, 3]];
  for (const [x, y, w, h] of pierres) { g.fillStyle = '#6a8c56'; g.fillRect(x, y, w, h); g.fillStyle = '#86a86a'; g.fillRect(x, y, w - 1, 1); g.fillRect(x, y, 1, h - 1); g.fillStyle = '#3c5832'; g.fillRect(x + 1, y + h - 1, w - 1, 1); g.fillRect(x + w - 1, y + 1, 1, h - 1); }
  g.fillStyle = '#9ab87a'; for (const [x, y] of [[3, 2], [10, 2], [7, 8], [13, 8], [3, 13], [11, 13]]) g.fillRect(x, y, 1, 1);
});
/** le côté d'un pilier : pierre sombre, mousse qui coule depuis le haut */
const COTE = () => peinte((g) => {
  const d = g.createLinearGradient(0, 0, 0, 64); d.addColorStop(0, '#34482c'); d.addColorStop(0.5, '#1c2818'); d.addColorStop(1, '#06080a');
  g.fillStyle = d; g.fillRect(0, 0, 16, 64);
  g.fillStyle = '#4a6a3e'; g.fillRect(0, 0, 16, 3);
  for (const [x, l] of [[1, 9], [4, 5], [6, 13], [9, 7], [12, 11], [14, 6]]) { g.fillStyle = '#3e5a34'; g.fillRect(x, 3, 1, l); g.fillStyle = '#2a3c24'; g.fillRect(x, 3 + l, 1, 2); }
  g.fillStyle = '#26341f'; for (let y = 16; y < 60; y += 9) g.fillRect(0, y, 16, 1);
}, 16, 64);

/** hauteur d'un mur à l'angle a (0 = midi) : haut au fond (nord), bas devant (sud, du côté de la caméra) ; inverse : pour
 *  le mur intérieur, qui est devant les cases au nord de l'anneau et derrière celles du sud */
const hautMur = (a, inverse) => { const devant = inverse ? Math.cos(a) : -Math.cos(a); return devant > 0.2 ? 0.5 : 1.4 + 3.4 * Math.max(0, 0.2 - devant); };

export function creerAnneau() {
  const G = new THREE.Group(), P = planAnneau(), cx = CA + 0.5, cz = CA + 0.5;
  // le vide : une brume verdâtre tout au fond, et des poussières qui brillent
  const fond = new THREE.Mesh(new THREE.RingGeometry(R_IN - 3, R_OUT + 3, 96).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#0c1a10' }));
  fond.position.set(cx, -9, cz); G.add(fond);
  const pts = [];
  for (let i = 0; i < 700; i++) { const a = Math.random() * Math.PI * 2, r = R_IN + Math.random() * (R_OUT - R_IN); pts.push(cx + Math.sin(a) * r, -1.5 - Math.random() * 7, cz - Math.cos(a) * r); }
  const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
  G.add(new THREE.Points(pg, new THREE.PointsMaterial({ color: '#7ab86a', size: 0.12, transparent: true, opacity: 0.7, depthWrite: false })));
  // les piliers : un seul maillage répété (dessus moussu, côtés sombres)
  const cases = [...P.piliers].map((k) => k.split(',').map(Number));
  const haut = 7, geo = new THREE.BoxGeometry(0.98, haut, 0.98); geo.translate(0, -haut / 2, 0);
  const cote = new THREE.MeshBasicMaterial({ map: COTE() }), dessus = new THREE.MeshBasicMaterial({ map: DESSUS() });
  const I = new THREE.InstancedMesh(geo, [cote, cote, dessus, mat('#050405'), cote, cote], cases.length);
  const M = new THREE.Matrix4();
  cases.forEach(([x, y], i) => { M.makeTranslation(x + 0.5, 0, y + 0.5); I.setMatrixAt(i, M); });
  I.instanceMatrix.needsUpdate = true; G.add(I);
  // les murs de l'anneau : pierre sombre, du fond du vide jusqu'au-dessus des piliers
  const N = 120, pierre = (c) => [mat('#2e2a28'), mat('#2e2a28'), mat(c), mat('#050405'), mat('#3a3532'), mat('#3a3532')];
  // une ouverture dans le mur pour la porte (mur intérieur) et pour l'ascenseur (mur extérieur)
  const angleDe = ([x, y]) => Math.atan2(x + 0.5 - cx, -(y + 0.5 - cz)), ouvert = (a, b) => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b))) < (Math.PI * 2) / N;
  for (const [r0, r1, inverse, trou] of [[R_IN - 2.5, R_IN, true, angleDe(P.porte.case)], [R_OUT, R_OUT + 2.5, false, angleDe(P.ascenseur.case)]]) {
    for (let i = 0; i < N; i++) {
      const a = (i / N) * Math.PI * 2, h = hautMur(a, inverse), rm = (r0 + r1) / 2;
      if (ouvert(a, trou)) continue;
      const g = new THREE.BoxGeometry(r1 - r0, h + 8, (Math.PI * 2 * r1) / N + 0.06); g.translate(0, (h - 8) / 2, 0);
      const b = new THREE.Mesh(g, pierre(i % 2 ? '#4a4440' : '#524c46')); b.position.set(cx + Math.sin(a) * rm, 0, cz - Math.cos(a) * rm); b.rotation.y = Math.PI / 2 - a; G.add(b);
    }
  }
  // le mur en travers : on ne passe pas de la porte à l'ascenseur sans faire le tour
  for (let y = 0; y < WA; y++) for (let x = 0; x < WA; x++) if (murTravers(x, y)) {
    const h = 1.1;
    const g = new THREE.BoxGeometry(1, h + 8, 1); g.translate(x + 0.5, (h - 8) / 2, y + 0.5); G.add(new THREE.Mesh(g, pierre('#4e4842')));
  }
  // la porte (vers les cinq horloges) : un seuil et un encadrement de laiton dans le mur intérieur
  const [px, pz] = P.porte.case;
  G.add(new THREE.Mesh(new THREE.BoxGeometry(1, 8, 1).translate(px + 0.5, -4, pz + 0.5), pierre('#5a5248')));
  G.add(new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.06, 0.9).translate(px + 0.5, 0.03, pz + 0.5), mat('#8a3a2a')));
  for (const s of [-0.5, 0.5]) { const [dx, dz] = P.porte.dir, ox = dz ? s : 0, oz = dx ? s : 0; G.add(new THREE.Mesh(new THREE.BoxGeometry(0.15, 2.4, 0.15).translate(px + 0.5 + ox, 1.2, pz + 0.5 + oz), mat('#a08040'))); }
  // sous l'ascenseur : un palier de pierre dans l'ouverture du mur
  G.add(new THREE.Mesh(new THREE.BoxGeometry(1, 8, 1).translate(P.ascenseur.case[0] + 0.5, -4, P.ascenseur.case[1] + 0.5), pierre('#5a5248')));
  // l'ascenseur : une cage de fer et sa plate-forme, contre le mur extérieur
  const [ax, az] = P.ascenseur.case, cage = new THREE.Group(); cage.position.set(ax + 0.5, 0, az + 0.5);
  cage.add(new THREE.Mesh(new THREE.BoxGeometry(1, 0.15, 1).translate(0, 0.07, 0), mat('#6a6a76')));
  for (const [a, b] of [[-0.45, -0.45], [0.45, -0.45], [-0.45, 0.45], [0.45, 0.45]]) cage.add(new THREE.Mesh(new THREE.BoxGeometry(0.1, 3, 0.1).translate(a, 1.5, b), mat('#5a4a2a')));
  cage.add(new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.15, 1.05).translate(0, 3, 0), mat('#7a6a40')));
  cage.add(new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 6, 6).translate(0, 6, 0), mat('#3a3a40')));
  G.add(cage);
  return G;
}
