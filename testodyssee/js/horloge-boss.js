// testodyssee/js/horloge-boss.js — le boss de la Tour de l'Horloge : le vieux magicien de l'observatoire (horloge-sommet.js).
// Combat de groupe (combat/groupe.js) : trois joueurs, un Pokémon en jeu chacun, contre ses deux Pokémon en jeu à la fois,
// Mentali et Noctali, niveau 50, trois blocs de vie chacun (façon PokéRogue, combat/regles.js). Leurs choix sont écrits
// ici (choixMagicien), pas laissés à l'IA du moteur : Noctali soutient (Vœu, Coup d'Main, Abri) et frappe de Tricherie,
// Mentali se soigne (Aurore), se protège et frappe de Psyko ou de Ball'Ombre selon ce qui fait le plus mal.
// À plusieurs, l'hôte du salon calcule le combat (comme les combats des donjons) ; messages en plus de ceux de l'horloge :
//   joueur → hôte : { t: 'djHorBP', party, test } prêt ; { t: 'djHorBX' } plus prêt ; { t: 'djHorBA', action } choix du tour
//   hôte → joueurs : { t: 'djHorB', etape: 'debut' | 'tour', evs, photo, boss }
// Méthodes ajoutées à la classe Horloge (horloge-jeu.js).
import { createMon, healFull } from '../../odyssee/js/core/mon.js';
import { MOVES } from '../../odyssee/js/data/moves.js';
import { validParty } from '../../odyssee/js/core/pvp.js';
import { Groupe } from './combat/groupe.js';
import { attaqueSeulement } from './combat/camps.js';
import { BOSS } from './horloge-sommet.js';

const copie = (o) => JSON.parse(JSON.stringify(o));
export const MAGICIEN = { cls: '', nom: 'Le vieux magicien', bs: 'vieil_homme' };
/** il faut être trois (en mode test, seul : on tient trois places) */
export const JOUEURS_BOSS = 3;
/** ses Pokémon : espèce, niveau, attaques (numéros), blocs de vie */
export const EQUIPE_MAGICIEN = [
  { sp: 196, lvl: 50, moves: [234, 94, 247, 182], nature: 'modest' },   // Mentali : Aurore, Psyko, Ball'Ombre, Abri
  { sp: 197, lvl: 50, moves: [273, 182, 270, 492], nature: 'careful' }, // Noctali : Vœu, Abri, Coup d'Main, Tricherie
];
export function equipeMagicien() {
  return EQUIPE_MAGICIEN.map((q) => {
    const m = createMon(q.sp, q.lvl, { iv: Array(6).fill(31), shiny: false });
    m.moves = q.moves.map((id) => ({ id, pp: MOVES[id].pp }));
    m.blocs = 3;
    return m;
  });
}
/** le choix de chaque Pokémon du magicien (manche : le combat vu depuis le joueur visé ; k : la place du Pokémon) */
export function choixMagicien(G, manche, k) {
  const mon = G.adverse(k); if (!mon) return null;
  const idx = (id) => mon.moves.findIndex((q) => q.id === id && q.pp > 0);
  const prendre = (id) => { const s = idx(id); return s >= 0 ? { type: 'move', id, slot: s } : null; };
  const memo = (G.memoMagicien ||= {}), avant = memo[k], pv = mon.hp / mon.stats[0], r = G.rng;
  const allie = G.ciblesAdverses().some((q) => q !== k);
  // Abri : jamais deux tours de suite
  const abri = (p) => (avant !== 182 && r() < p ? prendre(182) : null);
  let a = null;
  if (mon.sp === 197) {
    if (pv < 0.6 && !G.places[k].voeu && avant !== 273 && r() < 0.6) a = prendre(273);
    if (!a && allie && avant !== 270 && r() < 0.35) a = prendre(270);
    if (!a) a = abri(0.2);
    if (!a) a = prendre(492);
  } else {
    if (pv < 0.5 && avant !== 234 && r() < 0.6) a = prendre(234);
    if (!a) a = abri(0.15);
    if (!a) {
      const l = [94, 247].filter((id) => idx(id) >= 0).map((id) => ({ id, s: manche.estimate(1, 0, MOVES[id]) })).sort((p, q) => q.s - p.s);
      if (l.length) a = prendre(l[0].id);
    }
  }
  a ||= attaqueSeulement(manche, null);
  memo[k] = a.id;
  return a;
}

export const BossHorloge = {
  /** parler au magicien */
  async magicien() {
    const g = this.game, ui = g.ui, E = this.E, nom = MAGICIEN.nom;
    if (g.busy) return; g.busy = true;
    try {
      if (E?.magicien) { await ui.say(['Bien, bien... La lunette ne ment jamais : vous étiez attendus.', 'Le ciel n\'a plus rien à m\'apprendre ce soir. Revenez quand les étoiles auront tourné.'], { speaker: nom }); return; }
      await ui.say(['Trois ombres dans mon observatoire... Les étoiles l\'avaient annoncé.', 'Personne ne remonte le temps de cette tour sans affronter ce que j\'ai vu dans ma lunette.'], { speaker: nom });
      if (g.modeTest && await ui.yesNo('Mode test : passer ce combat (compté comme gagné) ?')) { await this.demander({ a: 'magicien' }); await this.apresMagicien(); return; }
      if (!validParty(g.state.party)) { await ui.say('Tes Pokémon ne sont pas en état de se battre.'); return; }
      if (!(await ui.yesNo('Affronter le vieux magicien ? (Il faut être trois.)'))) return;
      // prêt : on attend les autres (Échap pour partir)
      const debut = new Promise((r) => { this.attenteBoss = r; });
      this.envoyerBoss({ t: 'djHorBP', party: copie(g.state.party), test: !!g.modeTest });
      let parti = false;
      const box = ui.dialogBox();
      const maj = () => ui.typePage(box, `Prêts : ${this.pretsVus || 1}/${JOUEURS_BOSS}. En attente des autres explorateurs… (Échap : partir)`, { last: true });
      maj(); const iv = setInterval(maj, 700);
      const pop = g.input.push((key) => { if (key === 'b') { parti = true; this.attenteBoss?.(null); } });
      const msg = await debut;
      pop(); clearInterval(iv); ui.closeDialog(); this.attenteBoss = null;
      if (parti || !msg) { this.envoyerBoss({ t: 'djHorBX' }); return; }
      const res = await this.combatMagicien(msg);
      if (res === 'win') { await this.apresMagicien(); return; }
      // défaite : soignés, on revient devant l'ascenseur
      for (const m of g.state.party) healFull(m);
      await ui.say(['Le magicien abaisse sa baguette.', '« Pas encore. Revenez à trois, et regardez mieux le ciel. »']);
      const b = g.world.maps[BOSS];
      await g.warp({ map: BOSS, x: b.exitX, y: b.exitY - 1, dir: 'up' }, 'exit');
    } finally { g.busy = false; }
  },
  async apresMagicien() {
    const g = this.game;
    g.sound.play('victory');
    await g.ui.say(['Ha... Ha ! Trois esprits accordés comme les rouages d\'une horloge.', 'Le maître de cette tour ne vous attendait pas si tôt. La suite de votre chemin est écrite plus haut.'], { speaker: MAGICIEN.nom });
    for (const m of g.state.party) healFull(m);
    g.updateZone();
  },
  /** le combat chez soi : on rejoue ce que calcule l'hôte */
  async combatMagicien(intro) {
    const g = this.game, ui = g.ui, moi = g.donjons.moi;
    const { GroupeMiroir, brancherGroupe } = await import('./combat/vue.js');   // (écran : pas chargé par les tests)
    g.sound.play('legend'); g.view.shake = 0.4; await ui.flash(2, '#ffffff', 70);
    const miroir = this.miroirBoss = new GroupeMiroir({ moi, party: g.state.party, intro, boss: intro.boss });
    const envoyer = (action) => this.envoyerBoss({ t: 'djHorBA', action });
    const curtain = await g.encounterIntro('legend'); curtain.remove();
    g.musicLock = true;
    const defaire = brancherGroupe(g.bv, miroir, moi);
    let res;
    try { res = await g.bv.runPvp(miroir, miroir.duel(envoyer), { bg: 'cave' }); }
    finally { defaire(); g.bv.close(); g.musicLock = false; }
    if (res === 'out') {
      const box = ui.dialogBox(); ui.typePage(box, 'Tes Pokémon sont K.O. : tes équipiers continuent sans toi…', { last: true });
      for (;;) { const m = await miroir.prochain(); if (m.timeout || m.parti || m.photo?.state === 'over') { if (m.photo) res = m.photo.result; break; } }
      ui.closeDialog();
    }
    this.miroirBoss = null;
    g.sound.stopMusic(0.1); g.sound.current = null; g.updateZone();
    return res;
  },
  /** un message vers l'hôte (ou traité tout de suite si c'est nous) */
  envoyerBoss(m) {
    const S = this.salon, moi = this.game.donjons.moi;
    if (!S || S.hote) setTimeout(() => this.recevoirBoss(moi, m), 0);
    else S.H.send('host', m);
  },
  /** messages du combat (passés par recevoir de horloge-jeu.js) */
  recevoirBoss(from, m) {
    const S = this.salon, hote = !S || S.hote;
    if (m.t === 'djHorBP' && hote) { (this.pretsBoss ||= new Map()).set(String(from), { party: m.party, test: !!m.test }); this.verifierBoss(); return; }
    if (m.t === 'djHorBX' && hote) { this.pretsBoss?.delete(String(from)); this.verifierBoss(); return; }
    if (m.t === 'djHorBA' && hote) { this.actionBoss(String(from), m.action); return; }
    if (m.t === 'djHorB') {
      if (m.prets != null) this.pretsVus = m.prets;
      if (m.etape === 'debut') this.attenteBoss?.(m);
      else if (m.etape === 'tour') this.miroirBoss?.recevoir(m);
    }
  },
  /** chez l'hôte : les joueurs présents dans l'observatoire */
  presentsBoss() {
    const g = this.game, out = [];
    if (g.state && g.mapObj?.id === BOSS) out.push(g.donjons.moi);
    for (const o of g.link?.others.values() || []) if (o.map === BOSS) out.push(String(o.id));
    return out;
  },
  /** chez l'hôte : le combat commence quand trois joueurs présents sont prêts (seul en mode test) */
  verifierBoss() {
    if (this.combatBoss || !this.pretsBoss?.size) return;
    const presents = this.presentsBoss();
    for (const q of [...this.pretsBoss.keys()]) if (!presents.includes(q)) this.pretsBoss.delete(q);
    const prets = [...this.pretsBoss.keys()];
    for (const q of prets) this.diffuserBoss([q], { prets: prets.length });
    const test = prets.some((q) => this.pretsBoss.get(q).test);
    if (prets.length < JOUEURS_BOSS && !(test && prets.length === presents.length)) return;
    if (!presents.every((q) => prets.includes(q))) return;
    const D = this.game.donjons;
    const joueurs = prets.map((q) => ({ id: q, nom: D.nomDe(q), party: copie(this.pretsBoss.get(q).party) }));
    // mode test, à moins de trois : on tient plusieurs places pour faire les trois
    if (joueurs.length < JOUEURS_BOSS) joueurs[0].places = JOUEURS_BOSS - joueurs.length + 1;
    const combat = new Groupe({ joueurs, dresseur: MAGICIEN, reserve: equipeMagicien(), places: 2 });
    combat.choixAdverse = (manche, k) => choixMagicien(combat, manche, k);
    this.combatBoss = { combat, ids: prets };
    this.pretsBoss.clear();
    const evs = combat.start();
    this.diffuserBoss(prets, { etape: 'debut', groupe: true, evs, photo: combat.photo(), boss: MAGICIEN });
  },
  diffuserBoss(ids, m) {
    const S = this.salon, moi = this.game.donjons.moi;
    for (const q of ids) {
      if (q === moi) setTimeout(() => this.recevoirBoss('host', { t: 'djHorB', ...m }), 0);
      else S?.H.send(q, { t: 'djHorB', ...m });
    }
  },
  actionBoss(qui, action) {
    const C = this.combatBoss; if (!C || !action) return;
    const evs = C.combat.action(qui, action); if (!evs) return;
    this.diffuserBoss(C.ids, { etape: 'tour', evs, photo: C.combat.photo() });
    if (C.combat.state === 'over') {
      this.combatBoss = null;
      if (C.combat.result === 'win') this.demander({ a: 'magicien' });
    }
  },
};
