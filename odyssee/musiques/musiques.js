// odyssee/musiques/musiques.js — les musiques en fichiers (MP3, OGG…), rangées dans ce dossier.
// Chaque entrée devient un thème comme les autres : on l'utilise par son nom partout où l'on choisit une musique
// (`music: 'nom'` d'une carte, d'une zone ou d'un combat ; `musique: 'nom'` d'un donjon ou d'une salle du labo).
//
//   nom: { fichier: 'nom.mp3' }                      joue en boucle, du début à la fin
//   nom: { fichier: 'nom.mp3', boucle: [12.4, 98] }  joue une fois l'intro, puis boucle entre 12,4 s et 98 s
//   nom: { fichier: 'nom.mp3', boucle: false }       joue une seule fois (un jingle)
//   nom: { fichier: 'nom.mp3', volume: 0.7 }         plus bas (1 = tel quel)
//
// Un nom déjà pris par une musique du jeu (cave, route, trainer…) la remplace. Le fichier n'est chargé que la première
// fois qu'il joue ; s'il manque, on entend la musique `secours` (par défaut, aucune).
export const MUSIQUES = {
  // TestOdyssée, Temple des Éléments : le hall, les dalles et les salles de fin ; un chemin par élément ; le Gardien
  routevictoirerse: { fichier: 'routevictoirerse.mp3' },
  templedufeu: { fichier: 'templedufeu.mp3' },
  templedeleau: { fichier: 'templedeleau.mp3' },
  templedelaforet: { fichier: 'templedelaforet.mp3' },
  yghbosselt: { fichier: 'yghbosselt.mp3' },
  // TestOdyssée, Tombeau du Roi Sans Nom : la vallée dehors ; toutes les salles
  yghdesert: { fichier: 'yghdesert.mp3' },
  yghtombeau: { fichier: 'yghtombeau.mp3' },
  // TestOdyssée : le combat contre le Roi Sans Nom ; Bois des Contes : le labyrinthe, la forêt du Chaperon rouge,
  // la clairière et le jardin de la maison de Hansel et Gretel
  chop: { fichier: 'chop.mp3' },
  neyla: { fichier: 'neyla.mp3' },
  prague: { fichier: 'prague.mp3' },
  alley: { fichier: 'alley.mp3' },
  fairy: { fichier: 'fairy.mp3' },   // Sanctuaire des Trois Voies
  dmhh: { fichier: 'dmhh.mp3' },     // Tour de l'Horloge
  observatoire: { fichier: 'observatoire.mp3' },   // Tour de l'Horloge : l'observatoire du sommet (salle du boss)
  // en réserve (pas encore utilisée)
  toon: { fichier: 'toon.mp3' },
};
