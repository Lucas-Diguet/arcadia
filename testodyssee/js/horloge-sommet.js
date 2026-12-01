// testodyssee/js/horloge-sommet.js — la Tour de l'Horloge, le sommet (logique sans DOM) : la salle du boss, au bout de
// l'ascenseur de la salle des piliers. Un observatoire rond sous une coupole : parquet marqueté d'une carte du ciel et
// d'un cadran, une estrade au nord où une grande lunette de laiton vise le ciel par la fente de la coupole, des
// rayonnages de livres et de hautes fenêtres tout autour, un globe, une sphère armillaire, une table couverte de cartes.
// Le milieu reste libre : c'est là que se jouera le combat. Le dessin est dans horloge-sommet-vue.js.
import { room } from '../../odyssee/js/world/interiors.js';
import { T } from '../../odyssee/js/world/tiles.js';
import { HORLOGE } from './horloge.js';

export const BOSS = HORLOGE + ':boss';
/** la carte : carrée ; le centre de la salle, son rayon praticable */
export const WS = 27, CS = 13, R_S = 12.2;
/** l'estrade de la lunette (au nord) : centre et rayon */
export const ESTRADE = { c: [13.5, 7.6], r: 3.3 };
/** le mobilier : chaque meuble occupe ses cases */
export const MEUBLES = [
  { k: 'globe', cases: [[6, 9]] },
  { k: 'armillaire', cases: [[20, 9]] },
  { k: 'table', cases: [[4, 15], [5, 15], [4, 16], [5, 16]] },
  { k: 'livres', cases: [[22, 16], [21, 18], [6, 20]] },
  { k: 'pupitre', cases: [[10, 12]] },
];
/** la porte de l'ascenseur, au sud */
export const ASC = [13, 25];
const rayon = (x, y) => Math.hypot(x + 0.5 - (CS + 0.5), y + 0.5 - (CS + 0.5));
export const surEstrade = (x, y) => Math.hypot(x + 0.5 - ESTRADE.c[0], y + 0.5 - ESTRADE.c[1]) <= ESTRADE.r || (y + 0.5 < ESTRADE.c[1] && Math.abs(x + 0.5 - ESTRADE.c[0]) <= ESTRADE.r + 1.2);
/** une case où l'on marche */
export const libreSommet = (x, y) => rayon(x, y) <= R_S && !surEstrade(x, y) && !MEUBLES.some((M) => M.cases.some(([a, b]) => a === x && b === y));

export function construireSommet(world, retour) {
  const b = room(BOSS, WS, WS, { floor: 'cave', music: 'observatoire', wall: 'wall_cendre', name: 'Tour de l\'Horloge, l\'observatoire' });
  b.zone(0, 0, WS - 1, WS - 1, { name: 'Tour de l\'Horloge, l\'observatoire', music: 'observatoire' });
  b.sommet = true;
  for (let y = 0; y < WS; y++) for (let x = 0; x < WS; x++) b.set(x, y, libreSommet(x, y) ? T.FLOOR : T.BLOCK);
  b.exitX = ASC[0]; b.exitY = ASC[1];
  b.set(...ASC, T.MAT); b.warp(...ASC, { ...retour, step: true });
  b.object(10, 12, { use: (api) => api.game.ui.say(['Sur le pupitre, un registre ouvert. La dernière page est datée de cette nuit.', '« Quand les aiguilles se rejoindront, le maître de l\'horloge reviendra. »', 'Il n\'est pas encore arrivé.']) });
  // le vieux magicien, au pied de l'estrade (horloge-boss.js)
  b.npc({ id: 'horloge:magicien', x: 13, y: 11, dir: 'down', sprite: 'vieil_homme', move: 'static', name: 'Le vieux magicien', talk: (api) => api.game.horloge?.magicien() });
  world.maps[BOSS] = b;
  return b;
}
