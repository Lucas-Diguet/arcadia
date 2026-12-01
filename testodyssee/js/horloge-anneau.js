// testodyssee/js/horloge-anneau.js — la Tour de l'Horloge, étage 2 : la salle dans les murs (logique sans DOM).
// Depuis l'arrivée des cinq horloges, une porte mène dans l'épaisseur du mur : une seule salle, en anneau, qui fait tout le
// tour de la tour. Pas de sol : des piliers moussus au-dessus du vide. On marche d'un pilier à un pilier collé, et l'on
// saute par-dessus une case de vide (tout droit, jamais en diagonale) vers un pilier à deux cases ; on ne tombe jamais.
// Un mur en travers sépare la porte de la fin : il faut faire tout le tour, par un labyrinthe de piliers. Au bout,
// l'ascenseur monte à la salle du boss.
// Le labyrinthe : des piliers « carrefours » toutes les trois cases ; deux carrefours voisins sont reliés par un pilier
// posé sur l'une des deux cases entre eux (on marche puis on saute, ou l'inverse), ou par les deux (on marche). Deux
// cases de vide ne se sautent pas : sans pilier entre eux, deux carrefours ne se rejoignent pas.
import { room } from '../../odyssee/js/world/interiors.js';
import { T } from '../../odyssee/js/world/tiles.js';
import { HORLOGE, alea } from './horloge.js';

const cle = (x, y) => x + ',' + y;
const DIR4 = [[1, 0], [-1, 0], [0, 1], [0, -1]];
export const ANNEAU = HORLOGE + ':2:anneau';
export const BOSS = HORLOGE + ':boss';
/** la carte de l'anneau : carrée, centrée sur la tour */
export const WA = 81, CA = 40, R_IN = 26.5, R_OUT = 37.5;
/** l'angle de la porte (radians, 0 = midi, sens des aiguilles) : celui de l'arrivée des cinq horloges, au nord-ouest */
export const A0 = Math.atan2(-9, 23.9);
/** la demi-largeur (en cases d'arc) du mur en travers */
const MUR = 1.6;
const rayon = (x, y) => Math.hypot(x + 0.5 - (CA + 0.5), y + 0.5 - (CA + 0.5));
const angle = (x, y) => Math.atan2(x + 0.5 - (CA + 0.5), -(y + 0.5 - (CA + 0.5)));
const enTour = (a) => Math.atan2(Math.sin(a), Math.cos(a));
/** la distance (en cases, le long de l'arc, signée : négative avant la porte) au mur en travers */
export const arc = (x, y) => enTour(angle(x, y) - A0) * rayon(x, y);
/** dans l'anneau (ni mur intérieur, ni mur extérieur, ni mur en travers) */
export const dansAnneau = (x, y, marge = 0) => { const r = rayon(x, y); return r >= R_IN + marge && r <= R_OUT - marge && Math.abs(arc(x, y)) > MUR; };
/** une case du mur en travers */
export const murTravers = (x, y) => { const r = rayon(x, y); return r >= R_IN - 0.5 && r <= R_OUT + 0.5 && Math.abs(arc(x, y)) <= MUR; };

/** le labyrinthe : { piliers: Set, depart, fin, porte, ascenseur, graine } */
function construirePlan(graine) {
  const r = alea(graine), noeuds = new Map();
  for (let y = 0; y < WA; y += 3) for (let x = 0; x < WA; x += 3) if (dansAnneau(x, y, 0.3)) noeuds.set(cle(x, y), [x, y]);
  const voisins = (x, y) => DIR4.map(([dx, dy]) => [x + 3 * dx, y + 3 * dy, dx, dy]).filter(([a, b, dx, dy]) => noeuds.has(cle(a, b)) && dansAnneau(x + dx, y + dy, 0.3) && dansAnneau(x + 2 * dx, y + 2 * dy, 0.3));
  // départ : le carrefour le plus près du mur intérieur, juste avant le mur en travers ; fin : contre le mur extérieur, juste après
  const tous = [...noeuds.values()];
  const depart = tous.filter(([x, y]) => arc(x, y) < -2 && arc(x, y) > -7).sort((a, b) => rayon(...a) - rayon(...b))[0];
  const fin = tous.filter(([x, y]) => arc(x, y) > 2 && arc(x, y) < 7).sort((a, b) => rayon(...b) - rayon(...a))[0];
  // un arbre tiré au hasard (en profondeur : de longs couloirs et des culs-de-sac), puis quelques boucles
  const piliers = new Set(tous.map((c) => cle(...c))), vu = new Set([cle(...depart)]), pile = [depart], liens = [];
  const relier = (x, y, dx, dy) => {
    const u = r();
    if (u < 0.4) piliers.add(cle(x + dx, y + dy));
    else if (u < 0.8) piliers.add(cle(x + 2 * dx, y + 2 * dy));
    else { piliers.add(cle(x + dx, y + dy)); piliers.add(cle(x + 2 * dx, y + 2 * dy)); }
  };
  while (pile.length) {
    const [x, y] = pile[pile.length - 1], v = voisins(x, y).filter(([a, b]) => !vu.has(cle(a, b)));
    if (!v.length) { pile.pop(); continue; }
    const [a, b, dx, dy] = v[Math.floor(r() * v.length)];
    relier(x, y, dx, dy); liens.push(cle(x, y) + '|' + cle(a, b)); vu.add(cle(a, b)); pile.push([a, b]);
  }
  for (const [x, y] of tous) for (const [, , dx, dy] of voisins(x, y)) if (r() < 0.05) relier(x, y, dx, dy);
  // la porte : du départ, tout droit vers le centre jusque dans le mur intérieur ; l'ascenseur : de la fin, vers le mur extérieur
  const sortir = ([x, y], dedans) => {
    const vx = x + 0.5 - (CA + 0.5), vy = y + 0.5 - (CA + 0.5), s = dedans ? -1 : 1;
    const [dx, dy] = Math.abs(vx) > Math.abs(vy) ? [Math.sign(vx) * s, 0] : [0, Math.sign(vy) * s];
    let c = [x, y];
    for (;;) { c = [c[0] + dx, c[1] + dy]; const rr = rayon(...c); if (dedans ? rr < R_IN : rr > R_OUT) return { case: c, dir: [dx, dy] }; piliers.add(cle(...c)); }
  };
  const porte = sortir(depart, true), ascenseur = sortir(fin, false);
  return { piliers, depart, fin, porte, ascenseur, graine };
}
/** une case du vide de l'anneau (on peut sauter par-dessus) */
const videDe = (P, x, y) => dansAnneau(x, y) && !P.piliers.has(cle(x, y));
/** un pas depuis (x, y) dans le sens (dx, dy) : { x, y, saut } ou null (on ne tombe jamais) */
export function pasAnneau(P, x, y, dx, dy) {
  if (P.piliers.has(cle(x + dx, y + dy))) return { x: x + dx, y: y + dy, saut: false };
  if (videDe(P, x + dx, y + dy) && P.piliers.has(cle(x + 2 * dx, y + 2 * dy))) return { x: x + 2 * dx, y: y + 2 * dy, saut: true };
  return null;
}
/** les distances (en pas) depuis (x, y) */
export function distances(P, x, y) {
  const d = new Map([[cle(x, y), 0]]), f = [[x, y]];
  for (let i = 0; i < f.length; i++) { const [a, b] = f[i]; for (const [dx, dy] of DIR4) { const q = pasAnneau(P, a, b, dx, dy); if (q && !d.has(cle(q.x, q.y))) { d.set(cle(q.x, q.y), d.get(cle(a, b)) + 1); f.push([q.x, q.y]); } } }
  return d;
}
/** la graine retenue : de la porte à l'ascenseur, il faut faire tout le tour, et par un chemin bien plus long que l'arc */
function choisir() {
  for (let g = 1; g < 300; g++) {
    const P = construirePlan(7300 + g), d = distances(P, ...P.depart).get(cle(...P.fin));
    if (d && d >= 2 * Math.PI * (R_IN + R_OUT) / 2 * 0.75) return P;
  }
  throw new Error('anneau de l\'étage 2 : pas de labyrinthe');
}
let PLAN = null;
export const planAnneau = () => (PLAN ||= choisir());

/* ---------------- la construction ---------------- */
/** l'anneau et la salle du boss ; retour : la case d'arrivée dans l'anneau (pour la porte de l'étage 2) */
export function construireAnneau(world, retour) {
  const P = planAnneau();
  const m = room(ANNEAU, WA, WA, { floor: 'cave', music: 'dmhh', wall: 'wall_cendre', name: 'Tour de l\'Horloge, salle des piliers' });
  m.zone(0, 0, WA - 1, WA - 1, { name: 'Tour de l\'Horloge, salle des piliers', music: 'dmhh' });
  m.anneau = true;
  for (let y = 0; y < WA; y++) for (let x = 0; x < WA; x++) m.set(x, y, P.piliers.has(cle(x, y)) ? T.FLOOR : T.BLOCK);
  const [px, py] = P.porte.case;
  m.set(px, py, T.MAT); m.warp(px, py, { ...retour, step: true });
  const [ax, ay] = P.ascenseur.case;
  m.object(ax, ay, { use: (api) => api.game.horloge?.ascenseurAnneau() });
  world.maps[ANNEAU] = m;
  // la salle du boss : une grande salle ronde en haut de la tour, encore vide
  const b = room(BOSS, 19, 15, { floor: 'cave', music: 'dmhh', wall: 'wall_cendre', name: 'Tour de l\'Horloge, le sommet' });
  b.zone(0, 0, 18, 14, { name: 'Tour de l\'Horloge, le sommet', music: 'dmhh' });
  const [fx, fy] = P.fin;
  b.warp(b.exitX, b.exitY, { map: ANNEAU, x: fx, y: fy, dir: 'down', step: true });
  b.sign(9, 6, 'LE SOMMET DE LA TOUR\nIci attendra le maître de l\'horloge.\nIl n\'est pas encore arrivé.');
  world.maps[BOSS] = b;
  // on arrive sur le pilier collé à la porte, dos à elle
  return { x: px - P.porte.dir[0], y: py - P.porte.dir[1], dir: dirDe(P.porte.dir.map((v) => -v)) };
}
const dirDe = ([dx, dy]) => (dx > 0 ? 'right' : dx < 0 ? 'left' : dy > 0 ? 'down' : 'up');
