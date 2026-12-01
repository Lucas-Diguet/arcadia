// testodyssee/js/horloge-sommet-vue.js — le dessin de l'observatoire du sommet (horloge-sommet.js), en volumes : parquet
// marqueté (planches, cadran de laiton, carte du ciel au milieu), mur rond de rayonnages et de hautes fenêtres sur la nuit,
// nervures de la coupole, estrade et grande lunette de laiton, globe, sphère armillaire, table à cartes, piles de livres,
// pupitre, cage de l'ascenseur ; derrière le mur du fond, le ciel étoilé et une grosse lune. Textures peintes dans le code.
import * as THREE from 'three';
import { CS, R_S, ESTRADE, ASC } from './horloge-sommet.js';

const mat = (c) => new THREE.MeshBasicMaterial({ color: c });
const cx = CS + 0.5, cz = CS + 0.5;
function peinte(f, w, h, lisse = false) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  f(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  if (!lisse) { t.magFilter = THREE.NearestFilter; t.minFilter = THREE.NearestFilter; }
  return t;
}
/** un tirage pseudo-aléatoire fixe (le dessin est le même à chaque visite) */
function alea(g) { let a = g >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

/** le parquet : planches, grand cadran de laiton à douze heures, et au milieu une carte du ciel bleu nuit */
const PARQUET = () => peinte((g, W) => {
  const r = alea(11), k = W / (2 * R_S + 1.6), C = W / 2;
  // les planches, en long, deux tons de bois
  for (let y = 0; y < W; y += k * 0.5) for (let x = -((y / (k * 0.5)) % 2) * k; x < W; x += k * 1.5) {
    const b = 0.85 + r() * 0.2; g.fillStyle = `rgb(${Math.round(122 * b)},${Math.round(78 * b)},${Math.round(44 * b)})`; g.fillRect(x, y, k * 1.5 - 1, k * 0.5 - 1);
  }
  const anneau = (ra, ep, c) => { g.strokeStyle = c; g.lineWidth = ep; g.beginPath(); g.arc(C, C, ra, 0, Math.PI * 2); g.stroke(); };
  // le cadran : couronne de laiton, douze heures, soixante traits
  anneau(k * 9.2, k * 0.9, '#b08a3a'); anneau(k * 9.2, k * 0.12, '#6a4e1c'); anneau(k * 8.6, k * 0.1, '#e0c070');
  for (let i = 0; i < 60; i++) {
    const a = (i * Math.PI) / 30, grand = i % 5 === 0, r0 = k * (grand ? 7.4 : 8.1), r1 = k * 8.5;
    g.strokeStyle = grand ? '#e0c070' : '#a07c34'; g.lineWidth = grand ? k * 0.28 : k * 0.08;
    g.beginPath(); g.moveTo(C + Math.sin(a) * r0, C - Math.cos(a) * r0); g.lineTo(C + Math.sin(a) * r1, C - Math.cos(a) * r1); g.stroke();
  }
  // la carte du ciel : disque bleu nuit, étoiles, constellations reliées d'un trait d'or, cercle de l'écliptique
  const d = g.createRadialGradient(C, C, 0, C, C, k * 6.6); d.addColorStop(0, '#1e2e5a'); d.addColorStop(1, '#0e1430');
  g.fillStyle = d; g.beginPath(); g.arc(C, C, k * 6.6, 0, Math.PI * 2); g.fill();
  anneau(k * 6.6, k * 0.25, '#c8a04a'); anneau(k * 4.2, k * 0.06, '#5a6a9a');
  g.setLineDash([k * 0.2, k * 0.2]); g.strokeStyle = '#8a7a4a'; g.lineWidth = k * 0.06; g.beginPath(); g.ellipse(C, C, k * 5.6, k * 3.2, 0.5, 0, Math.PI * 2); g.stroke(); g.setLineDash([]);
  for (let i = 0; i < 160; i++) { const a = r() * Math.PI * 2, rr = Math.sqrt(r()) * k * 6.3; g.fillStyle = r() < 0.2 ? '#fff4c8' : '#c8d4ff'; const s = r() < 0.1 ? k * 0.14 : k * 0.07; g.fillRect(C + Math.sin(a) * rr - s / 2, C - Math.cos(a) * rr - s / 2, s, s); }
  for (let c = 0; c < 7; c++) {
    const a0 = (c / 7) * Math.PI * 2 + r(), r0 = k * (1.5 + r() * 4), pts = [];
    for (let j = 0; j < 4 + Math.floor(r() * 3); j++) pts.push([C + Math.sin(a0) * r0 + (r() - 0.5) * k * 2.4, C - Math.cos(a0) * r0 + (r() - 0.5) * k * 2.4]);
    g.strokeStyle = '#d8b860'; g.lineWidth = k * 0.05; g.beginPath(); pts.forEach(([x, y], j) => (j ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke();
    for (const [x, y] of pts) { g.fillStyle = '#fff4c8'; g.beginPath(); g.arc(x, y, k * 0.11, 0, Math.PI * 2); g.fill(); }
  }
  // la rose des vents au centre
  g.fillStyle = '#c8a04a';
  for (let i = 0; i < 8; i++) { const a = (i * Math.PI) / 4, l = k * (i % 2 ? 0.9 : 1.6); g.beginPath(); g.moveTo(C + Math.sin(a) * l, C - Math.cos(a) * l); g.lineTo(C + Math.sin(a + 0.35) * k * 0.3, C - Math.cos(a + 0.35) * k * 0.3); g.lineTo(C + Math.sin(a - 0.35) * k * 0.3, C - Math.cos(a - 0.35) * k * 0.3); g.fill(); }
}, 1024, 1024, true);
/** un rayonnage : cadre de bois sombre, trois étagères de livres de couleur */
const RAYON = (graine) => peinte((g) => {
  const r = alea(graine);
  g.fillStyle = '#3a2414'; g.fillRect(0, 0, 32, 64);
  for (let e = 0; e < 4; e++) {
    const y0 = 4 + e * 15;
    g.fillStyle = '#1a0e08'; g.fillRect(2, y0, 28, 12);
    for (let x = 2; x < 30;) { const w = 2 + Math.floor(r() * 3), h = 7 + Math.floor(r() * 5); g.fillStyle = ['#7a2a22', '#2a4a7a', '#3a6a3a', '#8a6a2a', '#5a2a5a', '#6a4a2a', '#2a5a5a'][Math.floor(r() * 7)]; g.fillRect(x, y0 + 12 - h, w, h); g.fillStyle = '#c8a04a'; g.fillRect(x, y0 + 12 - h + 2, w, 1); x += w + (r() < 0.15 ? 2 : 0); }
    g.fillStyle = '#5a3a1e'; g.fillRect(0, y0 + 12, 32, 3);
  }
  g.fillStyle = '#5a3a1e'; g.fillRect(0, 0, 2, 64); g.fillRect(30, 0, 2, 64); g.fillRect(0, 0, 32, 4);
}, 32, 64);
/** une haute fenêtre en ogive sur la nuit étoilée */
const FENETRE = () => peinte((g) => {
  const r = alea(5);
  g.fillStyle = '#4a4440'; g.fillRect(0, 0, 32, 64);
  g.fillStyle = '#0c1430'; g.beginPath(); g.moveTo(6, 60); g.lineTo(6, 20); g.quadraticCurveTo(16, 2, 26, 20); g.lineTo(26, 60); g.fill();
  g.fillStyle = '#c8d4ff'; for (let i = 0; i < 14; i++) g.fillRect(7 + Math.floor(r() * 18), 12 + Math.floor(r() * 46), 1, 1);
  g.fillStyle = '#6a5a3a'; g.fillRect(15, 10, 2, 50); g.fillRect(6, 36, 20, 2);
}, 32, 64);
/** le ciel derrière la coupole : nuit profonde, étoiles, une grosse lune pâle */
const CIEL = () => peinte((g, W, H) => {
  const r = alea(3), d = g.createLinearGradient(0, 0, 0, H); d.addColorStop(0, '#04060e'); d.addColorStop(1, '#16203e');
  g.fillStyle = d; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 500; i++) { g.fillStyle = r() < 0.15 ? '#fff4c8' : '#a8b8e8'; const s = r() < 0.08 ? 2 : 1; g.fillRect(Math.floor(r() * W), Math.floor(r() * H), s, s); }
  const mx = W * 0.62, my = H * 0.42, mr = H * 0.22, l = g.createRadialGradient(mx - mr * 0.3, my - mr * 0.3, mr * 0.1, mx, my, mr);
  l.addColorStop(0, '#fff8e0'); l.addColorStop(1, '#d8c89a');
  g.fillStyle = 'rgba(255,240,200,0.12)'; g.beginPath(); g.arc(mx, my, mr * 1.5, 0, Math.PI * 2); g.fill();
  g.fillStyle = l; g.beginPath(); g.arc(mx, my, mr, 0, Math.PI * 2); g.fill();
  g.fillStyle = 'rgba(150,130,90,0.35)';
  for (const [a, b, c] of [[-0.3, -0.2, 0.18], [0.25, 0.1, 0.12], [-0.05, 0.35, 0.1], [0.4, -0.3, 0.07], [-0.45, 0.25, 0.06]]) { g.beginPath(); g.arc(mx + a * mr, my + b * mr, c * mr, 0, Math.PI * 2); g.fill(); }
}, 512, 256, true);

/** hauteur du mur à l'angle a : haut au fond (nord), bas devant (sud, du côté de la caméra) */
const hautMur = (a) => { const devant = -Math.cos(a); return devant > 0.3 ? 0.7 : 3 + 5 * Math.max(0, 0.3 - devant); };

export function creerSommet() {
  const G = new THREE.Group();
  // le parquet
  const sol = new THREE.Mesh(new THREE.CircleGeometry(R_S + 0.8, 96).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: PARQUET() }));
  sol.position.set(cx, 0, cz); G.add(sol);
  // le mur : rayonnages et fenêtres sur la face intérieure, corniche de laiton
  const N = 72, R0 = R_S + 0.8, ep = 1.4, rayons = [RAYON(1), RAYON(2), RAYON(3)], fen = FENETRE();
  for (let i = 0; i < N; i++) {
    const a = (i / N) * Math.PI * 2, h = hautMur(a), rm = R0 + ep / 2;
    if (Math.abs(Math.atan2(Math.sin(a - Math.PI), Math.cos(a - Math.PI))) < 0.05) continue;   // l'ascenseur, au sud
    const larg = (Math.PI * 2 * R0) / N + 0.04, dedans = new THREE.MeshBasicMaterial({ map: i % 6 === 0 ? fen : rayons[i % 3] });
    const g = new THREE.BoxGeometry(ep, h, larg); g.translate(0, h / 2, 0);
    const b = new THREE.Mesh(g, [mat('#2a2420'), dedans, mat('#5a4a36'), mat('#050405'), mat('#3a3028'), mat('#3a3028')]);
    b.position.set(cx + Math.sin(a) * rm, 0, cz - Math.cos(a) * rm); b.rotation.y = Math.PI / 2 - a; G.add(b);
    const cor = new THREE.Mesh(new THREE.BoxGeometry(ep + 0.1, 0.1, larg).translate(-0.05, h + 0.05, 0), mat('#7a5a28'));
    cor.position.copy(b.position); cor.rotation.y = b.rotation.y; G.add(cor);
  }
  // les nervures de la coupole : elles montent du haut du mur, au fond, et s'arrêtent avant de passer au-dessus de la salle
  for (let i = 0; i < 9; i++) {
    const a = -Math.PI * 0.42 + (i / 8) * Math.PI * 0.84, h = hautMur(a);
    const n = new THREE.Mesh(new THREE.TorusGeometry(6, 0.16, 6, 16, Math.PI * 0.32), mat('#6a5232'));
    n.rotation.y = Math.PI / 2 - a; n.position.set(cx + Math.sin(a) * (R0 - 6), h, cz - Math.cos(a) * (R0 - 6));
    n.rotateOnAxis(new THREE.Vector3(0, 1, 0), 0); G.add(n);
  }
  // le ciel, derrière le mur du fond, avec la lune
  const ciel = new THREE.Mesh(new THREE.PlaneGeometry(70, 35), new THREE.MeshBasicMaterial({ map: CIEL(), depthWrite: false }));
  ciel.position.set(cx, 10, cz - R0 - 9); G.add(ciel);
  // l'estrade : plancher circulaire surélevé, rambarde de laiton, trois marches vers le sud
  const [ex, ez] = ESTRADE.c, eh = 0.8;
  const est = new THREE.Mesh(new THREE.CylinderGeometry(ESTRADE.r + 0.2, ESTRADE.r + 0.3, eh, 40), [mat('#4a2e18'), mat('#8a5a30'), mat('#2a1a10')]);
  est.position.set(ex, eh / 2, ez); G.add(est);
  // vers le nord, l'estrade rejoint le mur : une scène adossée au fond de la salle
  G.add(new THREE.Mesh(new THREE.BoxGeometry(2 * ESTRADE.r + 2.6, eh, ez).translate(ex, eh / 2, ez / 2), [mat('#4a2e18'), mat('#4a2e18'), mat('#8a5a30'), mat('#2a1a10'), mat('#4a2e18'), mat('#4a2e18')]));
  const bord = new THREE.Mesh(new THREE.TorusGeometry(ESTRADE.r, 0.06, 6, 40, Math.PI * 1.5), mat('#c8a04a'));
  bord.rotation.x = -Math.PI / 2; bord.rotation.z = Math.PI * 0.75; bord.position.set(ex, eh + 0.6, ez); G.add(bord);
  for (let k = 0; k < 3; k++) G.add(new THREE.Mesh(new THREE.BoxGeometry(2.2, eh * (k + 1) / 3, 0.5).translate(ex, (eh * (k + 1)) / 6, ez + ESTRADE.r + 0.6 - k * 0.45), [mat('#6a4424'), mat('#6a4424'), mat('#9a6a3a'), mat('#2a1a10'), mat('#7a4e2a'), mat('#7a4e2a')]));
  // la grande lunette : pied de fonte, tube de laiton cerclé, oculaire vers la salle, objectif vers la fente de la coupole
  const L = new THREE.Group(); L.position.set(ex - 0.6, eh, ez + 0.8);
  L.add(new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.9, 1.6, 12).translate(0, 0.8, 0), mat('#2a2a30')));
  L.add(new THREE.Mesh(new THREE.SphereGeometry(0.55, 12, 8).translate(0, 1.7, 0), mat('#3a3a44')));
  // pointé vers la fenêtre de l'est, en travers de l'estrade : on le voit en entier depuis la salle
  const tube = new THREE.Group(); tube.position.set(0, 1.8, 0); tube.rotation.z = -1.05; tube.rotation.x = -0.2; L.add(tube);
  tube.add(new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.38, 7.5, 18).translate(0, 2.2, 0), mat('#c8963a')));
  for (const y of [-1, 0.6, 2.4, 4.4, 5.8]) tube.add(new THREE.Mesh(new THREE.TorusGeometry(y > 3 ? 0.55 : 0.47, 0.06, 6, 18).rotateX(Math.PI / 2).translate(0, y, 0), mat('#7a5418')));
  tube.add(new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.6, 0.4, 18).translate(0, 6, 0), mat('#5a3e14')));
  tube.add(new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.16, 0.9, 10).translate(0, -1.9, 0), mat('#3a3a44')));
  G.add(L);
  // le pupitre et son registre, au pied des marches
  const pu = new THREE.Group(); pu.position.set(10.5, 0, 12.5);
  pu.add(new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.18, 1, 8).translate(0, 0.5, 0), mat('#4a2e18')));
  const plat = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.08, 0.6), mat('#6a4424')); plat.position.y = 1.05; plat.rotation.x = 0.35; pu.add(plat);
  const livre = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.04, 0.5), mat('#efe4c4')); livre.position.y = 1.11; livre.rotation.x = 0.35; pu.add(livre);
  G.add(pu);
  // le globe céleste
  const gl = new THREE.Group(); gl.position.set(6.5, 0, 9.5);
  gl.add(new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.3, 0.9, 8).translate(0, 0.45, 0), mat('#4a2e18')));
  gl.add(new THREE.Mesh(new THREE.SphereGeometry(0.55, 16, 12).translate(0, 1.4, 0), mat('#2a4a7a')));
  gl.add(new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.04, 6, 24).translate(0, 1.4, 0), mat('#c8a04a')));
  G.add(gl);
  // la sphère armillaire : anneaux de laiton entrecroisés
  const ar = new THREE.Group(); ar.position.set(20.5, 0, 9.5);
  ar.add(new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.32, 1, 8).translate(0, 0.5, 0), mat('#3a3a44')));
  for (const [rx, ry] of [[0, 0], [Math.PI / 2, 0], [Math.PI / 2, Math.PI / 2], [0.4, 0.8]]) { const o = new THREE.Mesh(new THREE.TorusGeometry(0.6, 0.035, 6, 28), mat('#d8b050')); o.rotation.set(rx, ry, 0); o.position.y = 1.55; ar.add(o); }
  ar.add(new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 8).translate(0, 1.55, 0), mat('#e0a030')));
  G.add(ar);
  // la table à cartes
  const tb = new THREE.Group(); tb.position.set(5, 0, 16);
  tb.add(new THREE.Mesh(new THREE.BoxGeometry(2, 0.12, 2).translate(0, 0.9, 0), mat('#5a3a1e')));
  for (const [a, b] of [[-0.85, -0.85], [0.85, -0.85], [-0.85, 0.85], [0.85, 0.85]]) tb.add(new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.9, 0.12).translate(a, 0.45, b), mat('#3a2414')));
  for (const [a, b, r, c] of [[-0.3, -0.2, 0.2, '#efe4c4'], [0.35, 0.3, -0.3, '#e4d4a8'], [0.1, -0.5, 0.6, '#d8e0f0']]) { const p = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.02, 0.65), mat(c)); p.position.set(a, 0.97, b); p.rotation.y = r; tb.add(p); }
  tb.add(new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.5, 8).rotateZ(Math.PI / 2).translate(0.5, 1.01, -0.6), mat('#c8a04a')));
  G.add(tb);
  // les piles de livres
  const r = alea(9);
  for (const [x, z] of [[22.5, 16.5], [21.5, 18.5], [6.5, 20.5]]) {
    let y = 0;
    for (let k = 0; k < 4 + Math.floor(r() * 3); k++) { const h = 0.12 + r() * 0.08, b = new THREE.Mesh(new THREE.BoxGeometry(0.7 - r() * 0.15, h, 0.5 - r() * 0.1), mat(['#7a2a22', '#2a4a7a', '#3a6a3a', '#8a6a2a', '#5a2a5a'][k % 5])); b.position.set(x, y + h / 2, z); b.rotation.y = (r() - 0.5) * 0.6; G.add(b); y += h; }
  }
  // l'ascenseur, au sud : sa cage de fer ouverte, la chaîne qui monte
  const [ax, az] = ASC, cage = new THREE.Group(); cage.position.set(ax + 0.5, 0, az + 0.5);
  cage.add(new THREE.Mesh(new THREE.BoxGeometry(1, 0.08, 1).translate(0, 0.04, 0), mat('#6a6a76')));
  // (sans toit : vue d'en haut, il cacherait celui qui arrive)
  for (const [a, b] of [[-0.48, 0], [0.48, 0], [-0.48, 0.48], [0.48, 0.48]]) cage.add(new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.9, 0.1).translate(a, 0.45, b), mat('#5a4a2a')));
  cage.add(new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.08, 0.08).translate(0, 0.9, 0.48), mat('#7a6a40')));
  G.add(cage);
  return G;
}
