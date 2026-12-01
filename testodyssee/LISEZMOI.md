# TestOdyssée, le labo d'Odyssée

Un jeu du Hub pour essayer des villes, des routes et des donjons avant de les mettre dans Odyssée. On choisit un lieu et
une équipe prête, et on y apparaît directement, seul ou à plusieurs. Rien n'est sauvegardé : la vraie partie d'Odyssée
n'est jamais touchée.

Le labo réutilise le moteur et les images d'Odyssée (`../odyssee/js/`, `../odyssee/img/`) sans les copier. La page déclare
`<base href="../odyssee/">` : les adresses relatives des écrans d'Odyssée (`img/hud/…`, `img/battle/…`) marchent
telles quelles, et les fichiers du labo sont appelés en `../testodyssee/…`. Ce qui est
propre au labo :

```
testodyssee/
├── js/main.js            démarrage, écran de choix (lieu, équipe, personnage)
├── js/jeu.js             le jeu d'Odyssée sans sauvegarde, avec « Changer de lieu » dans le menu
├── js/lieux.js           lieux proposés : donjons du labo, puis villes, routes et grottes d'Odyssée
├── js/equipes.js         équipes prêtes (niveau, badges, sac, toutes les CS)
├── js/contenu.js         Pokémon, objets, dresseurs et décor exclusifs du labo
├── js/objets.js          ce que font ces objets quand on les utilise (parchemins, CT, Bouchon d'Or)
├── js/rendu.js           donjons clairs, sol glacé, faisceaux de lumière
├── js/donjons/           un fichier par donjon (crypte.js, didier.js, miroirs.js, voies.js) et la liste (index.js)
├── js/combat/
│   ├── raid.js           combat à plusieurs contre un boss, barre de vie à blocs (sans écran, testé sous Node)
│   └── vue.js            ce combat dans l'écran de combat d'Odyssée, encadré des équipiers
└── js/donjon/
    ├── plan.js           le plan en texte devient une carte d'Odyssée
    ├── etat.js           règles partagées du groupe (sans écran, testées sous Node)
    ├── jeu.js            PNJ, portes, combats, dalles, panneau, échanges avec l'hôte du salon
    ├── mecaniques.js     questions, clés et serrures, ascenseur, journal, organisation du combat contre le boss
    ├── casse-tetes.js    glace, lumière et reflet, sans écran (résolus sous Node par les tests)
    ├── miroirs.js        le donjon des miroirs : énigme, miroirs de poche, robot, brasier, lumière, Copycat
    └── voies.js          le Sanctuaire des Trois Voies : portes à une personne, menteurs, parchemins, coffre et porte à code, caisses, grille
```

## Tester

- Seul : `testodyssee/` (ou `testodyssee/?lieu=crypte&equipe=debut` pour entrer directement).
- À plusieurs sur un seul écran : `tools/salon-test.html?jeu=testodyssee&n=3&params=lieu%3Dcrypte`
  ouvre trois joueurs côte à côte (clique dans un cadre pour le jouer). `&quitte=1` fait partir l'hôte au bout de
  20 secondes, pour voir le donjon continuer chez les autres.
- Pour de vrai : dans le Hub, l'hôte du salon lance TestOdyssée.
- Règles et plans : `node tools/test-testodyssee.mjs` (à lancer après chaque changement de donjon).

Pour lancer le site chez soi : `python3 -m http.server 8000` à la racine du dépôt, puis `http://localhost:8000/testodyssee/`.

### Le site du fork

Sur le fork de Lucas, chaque push sur `feat/testodyssee` publie un site léger (le Hub, Odyssée et le labo, sans les
autres jeux) : `.github/workflows/site-labo.yml`, qui assemble le site avec `tools/site-labo.sh`. Réglage du fork :
Settings → Pages → Source : « GitHub Actions ». Ce fichier d'action ne tourne que sur le fork : à ne pas envoyer
dans le dépôt d'Amiel.

## Faire un donjon

Dans les donjons (toute carte qui a un `donjon`), l'ambiance des grottes d'Odyssée (chauves-souris, cristaux qui scintillent,
poussière, gouttes : `AmbianceGrotte` de `odyssee/js/vie.js`) est coupée par `TestGame` (`js/jeu.js`).

Copier `js/donjons/crypte.js`, changer `id`, `carte` (commencer par `labo:`) et `nom`, puis ajouter le fichier à la
liste de `js/donjons/index.js`.

### Le plan

Le donjon se dessine en texte, une lettre par case :

| Lettre | Case |
|---|---|
| `#` | mur |
| `.` | sol |
| `S` | arrivée des joueurs (une seule) |
| `D` | sortie vers l'extérieur (sous l'arrivée), ou vers la salle d'avant |
| `N` | passage vers la salle suivante (salles séparées) ; muré tant que la salle n'est pas terminée, sauf salle `libre` ou fermée par une porte |
| `o` | dalle à tenir (sauf si `objets` définit `o`) |
| `i` | sol glacé : on glisse jusqu'au prochain obstacle |
| `0` à `9` | porte scellée ; elle s'ouvre quand la salle qui porte ce numéro est terminée |
| lettres de `pnj` | un PNJ (gardien, adversaire, boss), une seule fois chacun |
| lettres de `decor` | décor qui bloque le passage (`brasero`, `colonne`, `squelette`, `gargouille`, `caverock`…) |
| lettres de `objets` | objet qu'on utilise : panneau (`type: 'panneau'`, plusieurs cases côte à côte font un grand panneau) ou ascenseur |

Autres objets : `ramasser` (`objet`, `n` : un objet du Sac posé au sol, gardé en sortant) et ceux du donjon des
miroirs (`enigme`, `miroirMural`, `miroirPoche`, `robot`, `brasier`, `soleil`, `miroirFixe`, `socle`, `plaque`,
`copycat`). Un panneau demandé se pose au centre de la première salle, pas juste à l'entrée.
`mur: true` : l'objet est accroché au mur (sa lettre prend la place d'un `#`, la case reste un mur) ; il se lit en
faisant face au mur, et une affiche encadrée est dessinée sur la face du mur (`affiche` : son texte, pour mémoire).

Un ascenseur (`type: 'ascenseur'`) mène à l'ascenseur dont la lettre est `vers` ; on arrive sur la case libre à côté.
Avec `salle` et `serrures`, il reste fermé tant que cette salle n'est pas terminée. Deux parties du plan qui ne se
touchent pas (comme le bureau de Pierre) ne se rejoignent que par un ascenseur.

Les décors disponibles sont ceux d'Odyssée : la liste `deco`, `nature` et `mobilier` de `odyssee/js/data/sprites.js`.
Une lettre inconnue arrête le labo avec un message qui donne sa ligne et sa colonne.

### Le panneau d'entrée (tous les donjons)

Dehors, à côté de la porte, un panneau se lit en trois pages : le nom du donjon, une phrase (`entree`) et le nombre de
joueurs (`joueurs`). `exterieur()` renvoie sa place (`panneau: [x, y]`) ; le labo le pose.

| `joueurs` | Dernière page | Le donjon |
|---|---|---|
| `{ mode: 'solo' }` | Donjon solo | fait pour être seul : chacun a le sien (`solo: true`) |
| `{ mode: 'groupe', n: 3 }` | Donjon solo ou en groupe (3 joueurs recommandés) | une seule partie pour le groupe, rien ne bloque |
| `{ mode: 'exact', n: 4 }` | Donjon à 4 joueurs | des mécaniques demandent tout le monde ; la salle de dalles de l'entrée demande alors 4 joueurs sur les dalles (`requis` d'une salle pour un autre nombre) |
| `{ mode: 'entre', min: 3, max: 4 }` | Donjon à 3 ou 4 joueurs | les dalles demandent autant de joueurs que présents (entre 3 et 4) et notent ce nombre (`e.nb`) : des dresseurs peuvent n'être là qu'à 3 ou qu'à 4 (`pour`) |

La même indication s'affiche dans la liste des lieux, après le niveau (`niveau`).

Le menu (QUITTER LE DONJON) et le bouton de l'encadré du donjon ramènent dehors, devant la porte. Un donjon solo se
remet à zéro ; dans un donjon de groupe, seul le joueur qui part s'en va et ses clés pas encore posées retournent à
leur PNJ.

### Le PC d'aide (seulement dans les salles où on le décide)

Lettre d'objet `{ type: 'pc', decor: 'pc', salle: 's2' }`, et dans la salle `aide: { indice, simplifier, resoudre }`.
Pour une salle de glace : l'indice trace au sol le chemin vers le prochain miroir de poche (ou la sortie) ; `simplifier`
est une liste de cases `[x, y, '.' ou 'X']` (sol où l'on s'arrête, ou cristal) calculée à l'avance et vérifiée par les
tests (jamais coincé, plus court) ; « Résoudre » donne les miroirs qui manquent et passe à la salle suivante. L'aide
utilisée est notée dans le journal.

### L'extérieur

`exterieur()` construit l'extérieur du donjon avec les outils d'Odyssée (`GameMap`, `building`, `prop`, `sign`, comme
les lieux annexes de `odyssee/js/world/quetes.js`) et renvoie `{ carte, porte: [x, y] }`. La porte mène à l'arrivée `S`,
la sortie `D` ramène devant la porte, et dans l'écran de choix on apparaît deux cases devant l'entrée
(`?lieu=crypte&dedans` pour entrer directement). Pour passer un extérieur dans Odyssée, il suffit de relier sa
lisière à la grande carte, comme le fait `passage()` dans `quetes.js`.

### Les salles

`salles` donne l'ordre du donjon. Une salle ne s'ouvre que quand toutes celles d'avant sont terminées.

| Type | Terminée quand… |
|---|---|
| `accueil` | un joueur demande au gardien d'ouvrir. Le groupe présent est compté à ce moment-là |
| `combat` | tous ses adversaires (`pnj: ['a', 'b', 'c']`) sont battus. Un adversaire ne se combat que par un joueur à la fois |
| `dalles` | assez de joueurs se tiennent sur les dalles en même temps : autant que de joueurs présents, au plus le nombre de dalles |
| `boss` | ses PV partagés tombent à zéro. Chaque combat retire au boss les PV qu'on lui a infligés. PV du boss = PV normaux × (joueurs + 1) |
| `serrures` | chacun de ses PNJ donne une clé à qui le bat, et toutes les clés sont dans les serrures (de l'ascenseur). Une clé pas encore posée retourne à son PNJ si son porteur quitte le donjon |
| `raid` | le boss est battu dans un combat à plusieurs. Il commence quand tous les joueurs présents dans le donjon lui ont parlé |

| `libre` | rien à faire : la salle est ouverte dès le départ |
| `enigme` | on touche le bon miroir (`porteObjet` : la lettre du miroir qui s'efface). Mauvais miroir : même pénalité qu'une mauvaise réponse |
| `lumiere` | les deux faisceaux du brasier éclairent tous les soleils |
| `reflet` | on rejoint Copycat et on bat la copie de sa propre équipe |

`cle` du donjon : un objet du Sac qui ouvre la porte de l'extérieur. En y entrant, on propose de l'ouvrir avec la clé
(`textes.porteCle`) ; sans la clé, `textes.porteFermee`. Une fois ouverte, elle le reste. `sol` d'une
salle : la tuile de son sol, si elle doit différer de celle du style (`sol_reflet`, tuiles du labo dans `js/rendu.js`).

Un donjon `solo: true` n'est pas partagé : chaque joueur a le sien, et il se remet à zéro quand on en sort (les objets
de `objetsDuDonjon` quittent alors le Sac). `style: 'clair'` dessine le donjon en blanc.

**Salles séparées** : au lieu d'un `plan` pour tout le donjon, chaque salle a son propre `plan`. Chaque salle est alors
une carte à part, et on passe de l'une à l'autre avec un fondu, comme en entrant dans un bâtiment : `N` (en haut) mène
à l'arrivée `S` de la salle suivante, `D` (en bas) ramène devant le `N` de la salle d'avant (celui de la première salle
mène dehors). Une défaite ramène à l'entrée de la salle où l'on est. `vue: 2` montre la salle de plus haut.

`porte` est le numéro de la porte qui s'ouvre à la fin de la salle. `repere` sert aux salles sans PNJ (`'S'` pour
l'entrée, `'o'` pour les dalles) : c'est par là que le labo trouve les cases de la salle, dont il se sert pour afficher
son nom en y entrant.

### Les PNJ

```js
a: { id: 'ame1', cls: 'Âme', nom: 'errante', sprite: 'medium', dir: 'down', equipe: [[92, 18], [353, 19]] },
```

`quiz: 'delta'` fait du PNJ un questionneur : il pose la question `questions.delta` (4 réponses, la bonne en premier,
mélangées à l'affichage). Bonne réponse : combat, puis la clé `cle` s'il est battu. Mauvaise réponse : toute l'équipe
tombe à la moitié de ses PV, puis à 1 PV, puis plus rien. `raid: true, espece, niveau` : boss du combat à plusieurs.

`cls` et `nom` donnent « Âme errante envoie Fantominus ! ». `sprite` est l'apparence sur la carte (liste `chars` de
`sprites.js`), `bs` le dessin en combat s'il est différent. `equipe` : numéros des Pokémon et niveaux. `gardien: true`
pour le PNJ qui ouvre le donjon, `boss: true` pour le boss.

`vue: 6` : le dresseur guette droit devant lui (`dir`) sur 6 cases ; s'il voit le joueur, il vient à lui et le défie
(`defi` : sa phrase). `duoAvec: 'q'` : les deux dresseurs viennent ensemble et se battent à deux contre le joueur seul,
qui envoie alors ses deux premiers Pokémon (combat de groupe joué sur place).

Boss à blocs (`raid: true`) : `blocs`, `boost` (stat qui monte à chaque bloc, 0 : aucune), `moves`, `immunite`, et
`effets` : ce qui arrive quand un bloc se brise, indexé par le nombre de blocs restants (`boostTout`, `piegeRoc`,
`baisseAttaques`, `ko` : un Pokémon d'un joueur pas encore visé est mis K.O.). Chaque effet ne joue qu'une fois par
combat, même si le boss se soigne ; `soinBlocs: 2` : son attaque de soin rend deux blocs.

### Les musiques

Une musique se choisit par son nom : `musique` d'un donjon ou d'une salle, `music` d'une carte, d'une zone ou d'un
combat. Ce sont les thèmes composés par le code d'Odyssée (`THEMES` de `odyssee/js/audio.js` : `cave`, `tower`,
`mystic`…) ou des fichiers MP3 posés dans `odyssee/musiques/` et déclarés dans `odyssee/musiques/musiques.js` (voir
le `LISEZMOI.txt` du dossier). Ils sont rangés côté Odyssée pour suivre les donjons le jour où ils y passent.

- Temple des Éléments : `routevictoirerse` dans le hall, les salles des dalles et les salles de fin ; `templedufeu`,
  `templedeleau` et `templedelaforet` dans les salles de chaque chemin (à trois comme en solo) ; `yghbosselt` contre le
  Gardien (`musique` du PNJ). Dehors, la musique de la route.
- Tombeau du Roi Sans Nom : `yghdesert` dans la vallée, `yghtombeau` dans toutes les salles. Quand les morts-vivants
  apparaissent (le sceptre repris au sous-chef), les salles du -6 au -9 (`sallesMorts`) passent sur `musiqueMorts`,
  à donner (en attendant, elles gardent `yghtombeau`).

### Le journal

`journal` liste les sous-quêtes du donjon (une par salle à suivre), affichées dans le menu JOURNAL avec les objets de
quête du joueur (les clés). Tout ce qui est dans le journal reste dans le donjon.

L'encadré du donjon (en bas à droite) se cache et revient avec la touche N ou son petit bouton (`journalCache`, gardé
dans le navigateur pour tous les donjons) ; caché, il n'en reste qu'un onglet « Journal (N) ».

### La Grande Course (donjon, 1 à 4 joueurs)

`js/donjons/course.js`, mécaniques dans `js/donjon/course.js`. Un stade dehors, puis cinq salles : la ligne de départ
(l'arbitre lance une course pour tous : compte à rebours, la grille du départ se lève), le Défilé (deux dresseurs qui
barrent un couloir), la Salle des Urnes (Hanoï), la Salle de la Fresque (un dresseur et le puzzle), l'Arrivée (une ligne
à franchir). Tout le monde a les mêmes dresseurs et les mêmes casse-têtes (tirés de la même graine, `alea`), mais chacun
avance pour lui : dresseurs battus, casse-têtes résolus et grilles ouvertes ne comptent que chez soi (`this.course`,
remis à zéro à chaque course). On ne voit pas les autres coureurs (ni leur nom, ni leur personnage). Une défaite :
équipe soignée et dix secondes de pénalité. Partagé par le groupe (salle `c0`) : `depart` (la graine) et les arrivées
`fin:<graine>:<joueur>` ; le premier arrivé gagne, les autres sont prévenus. Le tableau du départ et de l'arrivée montre
les résultats de la course en cours.

### La Course de la Vallée (donjon, 2 ou 3 joueurs)

Une course comme la Grande Course (mêmes règles, `js/donjon/course.js` : départ commun lancé par l'arbitre, pénalité de
dix secondes par défaite, arrivées partagées, le premier gagne), mais chacun dans son couloir (`js/donjons/vallee.js`) :
une vallée encaissée, le couloir du milieu au fond, les deux autres sur les plateaux de chaque côté (`reliefVallee`).
On voit les autres courir sans pouvoir les rejoindre. Les trois couloirs sont identiques (`COULOIR`) : rochers à pousser
(sans Force), labyrinthe de rebords à sens unique, trois dresseurs (un par couloir, chacun le sien), un cairn qui remet
les rochers en place si l'on s'est coincé, la ligne d'arrivée en haut. L'arbitre donne les couloirs (`voies` des données
de la salle `c0`, `voiesPour` : à deux les plateaux, à trois le fond aussi) et chacun est posé au départ du sien
(`placerDansVoie`). `test-testodyssee.mjs` vérifie que les couloirs sont identiques et qu'un couloir se termine.

### Poussière-Ville (prototype du Far West)

`js/farwest.js` (sans DOM : la rue, l'enclos, les cibles, `trajet` d'une balle) et `js/farwest-jeu.js`. En arrivant, on
choisit sa touche de tir (gardée dans le navigateur ; le shérif permet d'en changer) ; si elle sert aussi à parler
(Espace, F…), elle parle quand il y a quelqu'un devant. On tire droit devant soi : la balle file jusqu'à la première
cible debout ou au premier obstacle. Hors épreuve, une cible tombée se relève au bout de 3 s ; l'épreuve du shérif
chronomètre les dix cibles (départ à l'entrée de l'enclos) et garde le record. Cibles dessinées par PixelForge
(`tools/pixelforge/contes_jardin.py`, dans `img/farwest/`). La suite prévue : des PNJ, des PNJ qui bougent, puis les joueurs.

### La Tour de l'Horloge, niveau 0 (au moins deux joueurs)

Au creux de la tour, une horloge gigantesque, tout à la même hauteur (`js/horloge.js`, sans DOM). Au centre, la barre
du pivot (on n'y marche pas) et le mécanisme central ; trois aiguilles (`js/horloge-aiguilles.js`) : la grande et large,
la grande et fine (la plus longue) et la petite (elle servira aux étages 1 et -1). Contre le mur, quatre plateformes :
sud (le quai), est, ouest, et la corniche nord, que seule l'aiguille fine atteint. Deux blocs de pierre (`BLOCS`, à
1 h et 11 h) arrêtent les aiguilles : la corniche nord est isolée tant qu'ils sont là.
Sur chaque plateforme, un levier rouge (grande aiguille) et un bleu (aiguille fine) la font tourner d'une heure ; celui qui
se tient sur l'aiguille est emporté avec elle (`emporter`), mais ne peut pas tirer le levier lui-même : seul, on ne quitte
pas le quai (vérifié pour toutes les heures, avec et sans les blocs).
Les salles sont dans l'épaisseur du mur (de `R_MUR` à `R_MUR2`), en secteurs de couronne, chacune sur sa carte dans le
même repère que la tour : labyrinthes à rambardes façon Tour Carillon (`labyrinthe` : treillis dans le secteur, rambardes
posées une à une tant qu'on n'est jamais coincé ; graines `GRAINES_SALLES`, vérifiées par `labyrintheValide`).
On entre dans la tour par le vestibule (`VESTIBULE`, au sud dans l'épaisseur du mur). Trois dalles (`DALLES_V`, dessinées en
volume par `dallesVestibule` de `js/horloge-jeu.js`) : la porte du fond ne s'ouvre, pour de bon (`porteV`), que quand trois
explorateurs s'y tiennent ensemble (en mode test, elle est ouverte) ; on le traverse en passant sous le
tube de cuivre qui le barre de droite à gauche (`TUBE_Y`), jusqu'à la porte du fond (`V_PORTE`, on y entre en marchant). La salle est est en deux moitiés (`est` et
`est2`) reliées par ce tube : on s'y glisse par sa bouche, au bout de chaque moitié, contre le mur d'extrémité (`auBout`, `entrerTube`), on y est dessiné en hauteur, on n'en descend
pas au milieu, et l'on ressort dans l'autre moitié. Au fond de la seconde, la clé de la grille (`cle1`). La salle ouest monte jusqu'au nord :
une grille fermée à clé y mène à la salle nord, où attend l'écrou du mécanisme (`cle`) : sans lui, le mécanisme dit qu'il lui
manque un morceau. Le mécanisme se prend depuis le bout d'une aiguille, contre la barre (`casesMecanisme`) : l'écrou
remis, il brise les deux blocs, puis fait monter ou descendre l'horloge librement, d'un étage à l'autre entre -1 et 1
(les aiguilles tournent de plus en plus vite, puis le décor glisse).
Tout ce qui fait sortir d'une salle (paillasson vers la plateforme, bout du tube, grille, coffre) est au bout de la salle,
contre le mur d'extrémité (`auBout`, le couloir y est creusé). De partout dans un labyrinthe, on peut revenir à sa porte (la grille fermée et le tube ne comptent pas comme des sorties).
En mode test, « Aller à une salle » liste les lieux de la tour (`salles` de `js/horloge-jeu.js`).
En passant la porte de la tour, la caméra recule pour la montrer en entier, puis on entre (`entrerTour`, `recul` de `js/horloge-jeu.js`).
À plusieurs, l'hôte tient l'état de l'horloge (`js/horloge-jeu.js`, messages `djHor`, `djHorE`, `djHorS`) : chacun anime
les aiguilles, et les joueurs posés sur une aiguille tournent avec elle à l'écran (`decalage`).
Dessin : `js/horloge-vue.js` ; rambardes et planchers : tuiles `sol_carillon`, `sol_carillon_bas`, `rambarde_*` de
`js/rendu.js`. Dans la liste des lieux : « Tour de l'Horloge (prototype) » ; vérifiée par `test-testodyssee.mjs`.

### La Tour de l'Horloge, étage 1

L'horloge y monte avec ceux qui se tiennent sur une aiguille : ils arrivent à la même place sur leur aiguille
(`surAiguille`, `caseSurAiguille` de `js/horloge.js`), les aiguilles à leur place d'arrivée (`NIVEAUX[1].arrivee` : la
grande devant la plateforme de 5 h, la fine devant celle de 7 h, la petite sous la grande). Ceux qui restent en bas
n'ont plus d'aiguille. L'état dit à quel étage est l'horloge (`niv`) ; la salle des aiguilles de chaque étage a sa carte
(`NIVEAUX`, `labo:horloge:1`). Le mécanisme ramène à l'étage 0.
La salle des aiguilles (`PLATEFORMES1`, `LEVIERS1`) : deux îlots de la petite aiguille, à 3 h et 9 h, plus près du centre,
sur le chemin des grandes aiguilles, qu'ils arrêtent (elles viennent buter et reviennent) ; quatre plateformes contre le
mur, à 1 h, 5 h, 7 h et 11 h, trop loin pour la petite. Les leviers verts font tourner la petite aiguille ; on passe d'une
grande aiguille à la petite quand elles sont à la même heure. Sur chaque îlot, un levier de fer lève la grille de la salle
du mur qui est derrière.
Les salles du mur (`js/horloge-n1.js`) relient deux plateformes : salle sud (5 h - 7 h), salle est (1 h - 5 h), salle
ouest (7 h - 11 h). Elles sont coupées de murs percés d'un seul passage (`coupes`), et la coupe du milieu des salles est
et ouest est une grille (`grilleE`, `grilleO`). Dedans, façon arène de Cimetronelle : des murs en travers (cloisons de
bois brun), percés d'ouvertures que ferment des tourniquets (`planSalle1`, `barrieresTroncon`), dessinés par
`python3 tools/pixelforge/tourniquets.py`.
Marcher dans un bras par le côté fait tourner le tourniquet d'un quart de tour, s'il a la place de balayer (`pousser`) :
seul l'arrête ce qu'on voit, une cloison, un mur de pierre (les coupes, tuiles `bloc_<n>`), un pilier posé dans un coin
du tourniquet (`'p'` dans les murs de `barrieresTroncon`, tuile `pilier`), un autre bras ou un joueur ;
jamais par le bout ; ils restent comme on les laisse, partagés par tous (l'hôte décide, `tq` dans l'état). Chaque tronçon
est vérifié : on doit pousser pour passer, chaque tourniquet sert, et de partout on rejoint ses deux bouts, par où qu'on
soit entré, même quand un autre joueur a laissé les tourniquets autrement (`analyser`, `tronconValide`, `noterTroncon`). Graines : `GRAINES_N1`, cherchées par `node tools/horloge-tourniquets.mjs`.
Au nord (11 h - 1 h), l'escalier (`ESCALIER`, `caseEscalier`) : un palier, puis un escalier de pierre qui fait tout le
tour de la tour en s'écartant vers l'extérieur, au-dessus des autres salles (on les voit en dessous), jusqu'à la grande
porte de l'étage 2 (palier `palierHaut`), fermée sans la clé du -1. Haut fait monter, bas descendre (`pasEscalier`) ; on est
dessiné au milieu des marches et la caméra tourne avec l'escalier (`milieuEscalier`, `cameraEscalier`). Dessiné en volumes dans `js/horloge-escalier.js` ; marches, contremarches, balustre et porte
dessinés par `python3 tools/pixelforge/horloge.py` (`img/horloge/`).

### La Tour de l'Horloge, étage -1

`js/horloge-m1.js` (`labo:horloge:-1`). Le mécanisme y descend depuis l'étage 0. Les aiguilles sont posées sur un sol de pierre (`rSol`) : on marche sur leur dessus, mais on
ne passe de l'une au sol (ou l'inverse) que par son échelle, accrochée du côté où elle tourne (`echelle`, `pasM1`) ; on ne
se sert du mécanisme que debout sur une aiguille. Plus de levier : la grande reste à 1 h et la fine à 7 h (`arrivee`,
`bornes`), elles coupent la salle en deux secteurs, celui de la grande mène à la porte des contrepoids, celui de la fine à
celle des balanciers. Les deux portes sont fermées à clé. Vingt totems de pierre noire de deux cases sur deux (`TOTEMS`, état
`totems`, dessinés par `totem` de `js/horloge-vue.js`) se poussent avec Force (`pousserTotem`, action `totem`, l'hôte
décide ; jamais sur une aiguille, ni contre le pivot, ni au pied d'une échelle ou devant une porte : `interditTotems`).
Sous deux d'entre eux, une clé (`CLES_M1`, une par secteur, poussable dès l'arrivée) : déplacer le totem la découvre par
terre, juste devant soi (`clesDecouvertes`, `clesVisibles`, dessinée par `clef` de `js/horloge-vue.js`) ; on la ramasse
(`ramasserCleM1`, action `cleM1`, état `clesM1`) et elle ouvre la porte de son secteur (`clesPrises`). Un totem ne revient
jamais sur une clé découverte. Pas de dresseur à cet étage.
Salle des contrepoids (porte à 3 h, une clé de la grande porte au bout, `cle3`) : trois fosses en travers, quatre chaînes qui échangent deux poids
(`CHAINES`, état `poids`, au moins trois chaînes à tirer, jamais coincé : `resoudreContrepoids`). Salle des balanciers
(porte à 9 h, l'autre clé de la grande porte `cle2` au bout) : des murs percés d'une ouverture que balaie un balancier, au même
rythme chez tous (l'heure de l'ordinateur, `balancier`) ; touché, on revient au début.

### La Tour de l'Horloge, étage 2 (à trois)

`js/horloge-n2.js` (`labo:horloge:2`), derrière la grande porte de l'escalier, ouverte par les deux clés du -1 (`cle2`, `cle3`).
Tout autour, le mur rond de la tour (`CENTRE2`, `R_MUR2`, `murRond` de `js/horloge2-vue.js`), et un passage de pierre de
chaque porte jusqu'au mur. Cinq
petites horloges au-dessus du vide (`HORLOGES2`), une aiguille chacune, de couleur (dessin `js/horloge2-vue.js`), qui
tourne d'une heure à chaque coup de son levier (état `h2`, l'hôte décide) en emportant ceux qui sont dessus
(`emporter2`) ; chacune ne va qu'entre deux heures (`de`, `a`) et ne passe ni sur une plateforme ni sur une autre
aiguille (`tourner2`). Quand le bout d'une aiguille touche celui d'une autre, on passe de l'une à l'autre. Leviers
(`LEVIERS2`) : ceux des horloges 1, 3 et 5 sur l'entrée, ceux des 2 et 4 sur la plateforme de l'est. Le voyage de
l'entrée à l'arrivée passe par les cinq horloges dans l'ordre : il faut un joueur à l'entrée, un sur la plateforme de
l'est (on y va par l'horloge 1) et un qui voyage. `resoudre(n)` explore tout : seul ou à deux, on n'arrive jamais ; à
trois, si (vérifié par `test-testodyssee.mjs`). À l'arrivée, le grand levier (`pont`) met en marche les monte-charges
de l'entrée et de l'est, et une porte dans le mur (`PORTE_ANNEAU`) mène à la salle des piliers.

La salle des piliers (`js/horloge-anneau.js`, `labo:horloge:2:anneau`, dessin `js/horloge-anneau-vue.js`) : une seule salle
dans l'épaisseur du mur, en anneau, qui fait tout le tour de la tour ; un mur en travers sépare la porte de l'ascenseur.
Pas de sol : des piliers moussus au-dessus du vide. On marche d'un pilier à un pilier collé, on saute tout droit par-dessus
une seule case de vide (`pasAnneau`) ; on ne tombe jamais. Labyrinthe : carrefours toutes les trois cases, reliés par un
pilier sur l'une des deux cases entre eux (arbre tiré au hasard, quelques boucles, `planAnneau`), vérifié par
`test-testodyssee.mjs` (de la porte à l'ascenseur, au moins les trois quarts du tour). Au bout, l'ascenseur
(`ascenseurAnneau`) monte au sommet (`labo:horloge:boss`), la salle du boss.

Le sommet (`js/horloge-sommet.js`, dessin `js/horloge-sommet-vue.js`) : un observatoire rond sous une coupole, encore sans
boss. Parquet marqueté d'un grand cadran de laiton et d'une carte du ciel bleu nuit (constellations, rose des vents), mur
de rayonnages et de hautes fenêtres sur la nuit, nervures de la coupole, estrade adossée au nord avec une grande lunette
de laiton, globe céleste, sphère armillaire, table à cartes, piles de livres, pupitre et son registre (`MEUBLES`,
`ESTRADE`, `libreSommet`). Le milieu reste libre pour le combat. La caméra y recule un peu et regarde vers le nord
(`update` de `js/horloge-jeu.js`).

Le boss (`js/horloge-boss.js`, méthodes ajoutées à la classe `Horloge`) : le vieux magicien, au pied de l'estrade. Combat
de groupe (`js/combat/groupe.js`) : trois joueurs, un Pokémon en jeu chacun, contre ses deux Pokémon en jeu à la fois,
Mentali (Aurore, Psyko, Ball'Ombre, Abri) et Noctali (Vœu, Abri, Coup d'Main, Tricherie), niveau 50, trois blocs de vie
chacun (`EQUIPE_MAGICIEN`). Leurs choix sont écrits dans `choixMagicien` (branché par `choixAdverse` de `Groupe`). Chacun
lui parle et se dit prêt ; l'hôte lance le combat quand trois joueurs présents dans l'observatoire sont prêts
(`verifierBoss` ; en mode test, seul, on tient trois places) et le calcule (messages `djHorBP`, `djHorBX`, `djHorBA`,
`djHorB`) ; victoire notée dans l'état (`magicien`). Défaite : équipe soignée, retour devant l'ascenseur. Règles ajoutées
dans `js/combat/regles.js` : Coup d'Main (les autres places adverses frappent 50 % plus fort ce tour-ci), Tricherie (avec
l'Attaque de la cible), un soin ne répare pas un bloc brisé ; Vœu marche dans les combats de groupe.

### Le Musée des Dunes (scène du sceptre)

`js/musee.js` ajoute un musée aux Dunes d'Ocre, dans le labo seulement (le vrai jeu n'est pas touché) : le bâtiment se
pose sur un rectangle de sable libre, au plus près de l'arène (`place`). Dedans, un musée à l'antique tout en longueur
(murs de grès `wall_antique`, style `antique` de `odyssee/js/render/murs-tex.js`, sol de marbre), une carte par salle
(`SALLES`), de gauche à droite : le hall (`labo:musee`, la porte de la rue), la Galerie des Fossiles (huit statues de
Pokémon fossiles sur socle, dessinées à chaque image par `Musee.tick` : Ptéra, Kabutops, Amonistar, Charkos…), la
Galerie des Caravanes, la Salle des Écrits, et tout au bout la Salle du Roi Sans Nom (`labo:musee:roi`) avec le sceptre
sous verre (`vitrine`, `vitrine_vide` : `python3 tools/musee-images.py`). On passe d'une salle à l'autre par deux cases
ouvertes dans le mur de côté (`relier`, téléporteurs `step`). L'avancée est dans les drapeaux de la partie :

- `musee:scene` : quelques pas dans la salle du Roi, Khamsin (le chef de Sable-Noir du Tombeau) parle seul devant la
  vitrine, raconte la légende du roi et de son trésor caché dans son cercueil, et s'en va (`Musee.scene`). Avant cela,
  le champion n'est pas dans son arène : le guide le dit en entrant (`championAbsent`, branché sur `gymWelcome` de `js/jeu.js`).
- `musee:champion` : posé à la remise du badge dans l'arène des Dunes (`badgeScene` de `js/jeu.js`) ; deux policiers
  discutent alors devant l'arène.
- `musee:vol` : à la sortie de l'arène, les deux policiers parlent du vol d'une « relique inestimable » et posent
  trois questions sans conséquence (`police`). Ensuite la vitrine est vide, trois policiers barrent son accès, le hall
  est plein de policiers et de journalistes (PNJ à condition `when`).

Le lieu « Musée des Dunes » de la liste fait apparaître devant le bâtiment. Rien n'est lié au Tombeau pour l'instant.

### Les pancartes de classement

Un donjon peut avoir des pancartes qui montrent les dix meilleurs temps : noms des joueurs (tout le groupe), date, durée.
Le chrono part quand on entre dans le donjon et s'arrête à sa fin, ou à la défaite d'un PNJ choisi.

```js
classements: [{ id: 'trio', nom: 'Temple des Éléments — à trois', pnj: 'M' }],   // sans pnj : la fin du donjon
pancartesClassement: [{ classement: 'trio', salle: 'h0', cote: 'gauche' }],       // contre le mur de gauche ou de droite
```

Les résultats sont gardés dans le navigateur (`STOCKAGE` de `js/donjon/classement.js`) ; on pourra les envoyer au relais plus tard.
Pancartes posées : Donjon des Miroirs (salle 1, à gauche), Temple des Éléments (hall : à trois à gauche, solo à droite).

### Le combat à plusieurs

Chaque joueur a un Pokémon en jeu ; le boss agit une fois par tour contre un joueur tiré au sort. Ses PV sont
multipliés par le nombre de joueurs et découpés en 3 blocs : un coup ne casse jamais plus d'un bloc, et chaque bloc
cassé donne +1 en Vitesse au boss. Un joueur dont l'équipe est K.O. attend la fin du combat des autres. L'hôte calcule
tout (`js/combat/raid.js`) ; l'écran de chaque joueur rejoue les tours (`js/combat/vue.js`).

### Le donjon des miroirs

Seul, niveau 35, six salles séparées. La porte s'ouvre avec la Clé des Miroirs (`cle-miroirs`, dans le Sac
de toutes les équipes du labo) :

0. **Salle du Secret** (`s0`, même taille que l'Énigme) : un seul miroir (`miroirSecret`), qui pose une devinette
   (« Je n'existe que si tu me gardes, et je disparais dès que tu me dis. Qui suis-je ? »). On tape la réponse au
   clavier ; « secret » et « silence » sont acceptés (`reponses`), sans tenir compte des majuscules, des accents, d'un
   article au début ni d'un « s » final, et à une faute de frappe près pour les mots de 6 lettres ou plus
   (`reponseJuste` de `casse-tetes.js`, vérifié par les tests). Mauvaise réponse : pas de pénalité, le miroir reste.
1. **Énigme** : le panneau au centre montre une horloge vue dans un miroir (3 h 40) et les trois réponses, avec une
   flèche vers leur miroir (`<-` gauche, `↑` milieu, `->` droite). Le bon miroir (gauche, 8 h 20) s'efface et
   découvre le passage ; les deux autres se brisent (« Le miroir se brise. ») et font tomber l'équipe à la moitié de ses PV.
1 bis. **Salle des Cinq Miroirs** (`s1b`, au moins deux fois la surface de l'Énigme) : cinq miroirs au cadre de
   couleur, de gauche à droite jaune, rouge, bleu, noir, vert (`miroir_mur_<couleur>`, le miroir d'origine recoloré).
   Le panneau (`enigmes.couleurs`) donne trois indices : pas au bord, aucun voisin rouge, pas la couleur du feu. Seul
   le noir convient (vérifié par les tests) et découvre le passage. Un mauvais miroir se brise (« Le miroir se brise. »,
   sans autre message) et chaque Pokémon perd un quart de ses PV, jamais K.O. (`penalite: 'quart'` de la salle). La salle
   est assez courte pour voir les cinq miroirs depuis le panneau.
2. **Galerie de Glace** (40 × 27 de glace) : à l'entrée, un plateau de 7 × 4 cases et trois rangées sans glace sous la
   zone glissante ; un PC d'aide sur le plateau, qui ne propose que de simplifier la salle. Cinq petits miroirs sur la glace. Trois sont des miroirs de poche (dans le
   journal), deux sont piégés et envoient une copie du premier Pokémon encore debout de l'équipe. Les copies (miroirs
   piégés, Copycat) gardent l'objet de l'original : pas de gemme ajoutée, Méga seulement si l'original tient la sienne
   (`copie: true` du combat).
4. **Salle du Brasier** (huit rangées vides à l'entrée : le brasier est au centre) : pas de rencontres au hasard ; tant
   que le brasier est éteint, cinq Funécire et deux Sorbébé se promènent dans la salle (`errants`, images de face
   dessinées dans le décor), toujours ce nombre : s'approcher de l'un d'eux lance le combat, et il revient ailleurs
   quelques secondes plus tard, loin du joueur. Chaque Funécire battu laisse un Feu Follet ; on les jette un par un (un
   texte par stade du brasier), 5 l'allument et les Pokémon disparaissent. Un Pokémon Glace battu donne une Eau Fraîche, et éteint le brasier s'il n'a pas ses
   5 feux. Puis on tourne les miroirs sur pied et on pose les 3 miroirs de poche sur les bons socles (une seule
   solution, 5 miroirs à tourner) jusqu'à éclairer les deux soleils : la grande porte s'ouvre.
5. **Salle du Reflet** (vue de plus haut, sol bleu pâle sous les murs blancs) : le grand miroir est une vitre blanche debout, deux fois plus haute
   que les murs, d'un seul tenant, sans cadre, sur la ligne du milieu (`dessinerMiroir`), purement visuelle ; collé à lui, le joueur y voit son reflet (son personnage, retourné, à
   demi transparent). Copycat refait chaque pas en miroir (gauche et droite pareil, haut et bas
   inversés), chacun de son côté de la ligne du milieu, dans un grand labyrinthe (65 pas au mieux). Arrivé à côté de
   lui, on affronte sans un mot une copie soignée de toute sa propre équipe. Le menu (ou l'affiche encadrée sur le mur juste en face de
   l'entrée) ramène au début de la salle.

Récompenses : un Bouchon d'Or (IV au maximum, pour renforcer l'équipe) et un Éclat de Miroir (pour un futur donjon).
Dessins : Copycat, mime au masque blanc (`tools/pixelforge/copycat.py`, 4 directions et 2 pas) ; palais du Parvis : modèle 3D `templeMiroirs` de `labo3d.js` ; miroirs de poche, miroirs sur pied, fourneau à charbon
(`tools/pixelforge/fourneau.py`) et grande porte de la Salle du Brasier viennent de PixelForge (32 pixels par case, `DENSITE_2` de `contenu.js`).
La pancarte du classement est dans la Salle du Secret.
`tools/test-testodyssee.mjs` vérifie l'enchaînement des salles, qu'on ne reste jamais coincé sur la glace (quels que
soient les objets déjà pris) et que c'est assez long, que la lumière n'a qu'une solution, et que Copycat est rejoignable.

### Le Sanctuaire des Trois Voies

À trois, salles séparées. Les chemins se séparent après la salle 2 : `apres` d'une salle dit quelles salles doivent
être terminées avant elle (au lieu de l'ordre de la liste), `suivante` où mène son passage N. Une salle `voies`
(`voies: { lettre: salle }`) a des portes qui ne laissent passer qu'un joueur chacune (action `voie` d'etat.js), sans
retour possible.
Les salles sombres se voient sur la moitié de l'écran, en cercle, comme le labyrinthe du Bois des Contes (`vueLarge`).

1. **Salle des Dalles** : trois dalles, la porte s'ouvre quand chacune est tenue (donjon « à 3 joueurs »).
2. **Salle des Trois Voies** : le trio des lacs en statues, le panneau, trois portes avec leur inscription.
3. **Épreuves** (un joueur chacune), avec un parchemin à deux chiffres au bout :
   - Sagesse : cinq statues, certaines mentent toujours ; on désigne chacune (vraie, menteuse, ou pas encore), sans
     punition ; la porte s'ouvre quand toutes sont bien désignées (une seule solution, vérifiée par les tests).
   - Force : deux Karatékas face à face sur les flancs, qui viennent ensemble au joueur (combat à deux contre un, ses
     deux premiers Pokémon en jeu), puis le Gardien de la Force (combat à blocs en solo) : les attaques spéciales ne
     l'affectent pas tant que son premier bloc tient (`immunite: 'speciale'` ; `'physique'` pour l'inverse), Attaque
     en hausse à chaque bloc cassé (`boost: 2`).
   - Courage : une grande salle en croix, couloirs de cinq cases. L'interrupteur du bas ouvre la grille de gauche
     5 secondes ; avant elle, côté centre, une dresseuse attaque au passage (`embuscade`) ; l'interrupteur du bout
     rouvre la gauche et ouvre la droite 4 secondes ; avant la droite, des caisses à pousser (au moins 8 poussées,
     un PC dans le mur du couloir d'entrée les remet en place) ; l'interrupteur de droite ouvre la grille du haut.
     Chaque grille ferme tout le couloir. Coincé derrière une grille refermée, sans interrupteur ni sortie à portée :
     retour à l'entrée de la salle, tout est à refaire (la dernière grille passée, on est passé). Chaque interrupteur
     dit quelles grilles il ouvre (`ouvre`) et combien de temps (`duree`).
4. **Salles des Codes**, la même grande salle pour chacun, dans le noir (`sombre: true`, Flash n'y fait rien),
   le coffre qui brille au centre : cinq gardiens (un deuxième parchemin), un coffre qui s'ouvre avec ses
   deux nombres (dans un sens ou dans l'autre) et donne l'ordre du code, par exemple « Force, Force, Courage,
   Courage » : le code à huit chiffres de la grande porte est fait des nombres des deux autres chemins, à se dire
   à l'oral. Codes et ordres sont tirés au sort à chaque descente par l'hôte (`preparer` du donjon) ; des quatre
   combinaisons, une seule ouvre. Les gardiens guettent (`vue`) et viennent défier qui passe devant eux ; la sortie
   s'ouvre avec la grande porte (`ouvertPar: 'porte'`).
5. **Couloir des Sentinelles** : trois sentinelles sur les flancs, à affronter l'une après l'autre, chacune à trois contre trois
   (salle `type: 'groupe'`, `pnj` dans l'ordre). Le dresseur garde trois Pokémon en jeu et remplace ceux qui tombent
   par ceux de sa réserve (neuf chacune) ; chaque joueur choisit le Pokémon qu'il vise après son attaque, les autres
   adversaires et les équipiers sont dans les encadrés. Pas de soin entre deux sentinelles. En mode test, seul, on
   envoie ses trois premiers Pokémon (un joueur peut tenir plusieurs places : `places` dans `Groupe`).
6. **Cœur du Sanctuaire** : le Gardien des Trois Voies (Mew), à trois contre un, cinq blocs. Premier bloc brisé :
   toutes ses stats montent et des pièges de roc blessent chaque Pokémon qui entre ; deuxième : Attaque et Attaque
   Spéciale des Pokémon en jeu baissées de deux crans et un Pokémon K.O. ; troisième et quatrième : un autre K.O.,
   jamais deux fois le même joueur. Son Soin rend deux blocs. Récompenses : la CT Abri et la Relique de Triforce.

Un combat à plusieurs (`raid`, ou `groupe` : moteur `js/combat/groupe.js`, autant de Pokémon adverses en jeu que de
joueurs, `places` pour en fixer le nombre) se lance quand tous les joueurs présents sur la carte de sa salle sont prêts : il peut
y en avoir plusieurs dans un donjon, et seul celui de la dernière salle termine le donjon.

### La Pyramide de l'Ascension

`js/donjons/pyramide.js` (salles), `js/donjon/pyramide.js` (mécaniques), à 3 ou 4 joueurs, équipe de niveau 35. Rien
ne soigne en montant sauf la fontaine ; perdre un combat, n'importe où, ramène dehors (`elimine`). Les objets de soin
du Sac (poches Soins et Baies) sont mis de côté en entrant et rendus en sortant ; ce qu'on trouve dedans y reste.

1. **Salle des Dalles** : quatre dalles, autant de joueurs que présents (3 ou 4).
2. et 3. **Étages** (`type: 'etage'`) : dresseurs seuls et duos (`duo: true`), certains seulement à 3 ou à 4 joueurs
   (`pour: 3` / `pour: 4`). Un duo se combat à deux joueurs (moteur `js/combat/groupe.js`, deux Pokémon adverses en
   jeu) : le premier appelle, les autres joueurs de la salle sont prévenus, le premier qui répond fait équipe.
   Objets de soin au sol partagés (`type: 'soin'` : le premier qui le prend l'a). Tous les dresseurs battus, l'escalier
   apparaît sur un des emplacements `E` (3 puis 4), tiré par l'hôte à chaque ascension (`preparer`).
4. **Salle de la Fontaine** : la fontaine soigne l'équipe et efface les objets de soin du Sac ; quatre portes, une par
   joueur (`porteP`, actions `voie` comme les Trois Voies).
5. à 7. **Grottes** : trois par porte, chacun les siennes : deux dresseurs par grotte, objets (chacun les siens),
   Pokémon sauvages rares (`rencontres`, `taux`) qu'on ne peut pas fuir. Les trois plans (56 × 40 cases,
   `js/donjons/pyramide-grottes.js`) sont dessinés par `python3 tools/pyramide-grottes.py [graine]` (ne pas les
   modifier à la main) : cavités reliées par des galeries qui tournent, boucles, culs-de-sac et tunnels avec un objet
   au fond, un rebord `v` qu'on ne passe qu'en descendant (raccourci vers le bas), `1` et `2` les deux dresseurs.
8. **Arènes** (`type: 'arene'`, `portes` : les lettres des portes qui y mènent) : les portes I et II mènent au Levant,
   III et IV au Couchant. Quand les joueurs attendus parlent au juge, l'hôte lance le duel : combat entre joueurs
   d'Odyssée, équipes telles quelles. Le perdant redescend, le gagnant est soigné et monte. Seul dans son arène (à 3,
   ou si personne d'autre n'est venu par ses portes) : le reflet de l'équipe d'un joueur de l'autre arène, à PV
   pleins. L'adversaire prévu a perdu en route : c'est son reflet qui le remplace (l'hôte garde son équipe).
9. **Sommet** (`type: 'sommet'`, `couchant: true` : soleil couchant) : quand les deux arènes ont rendu leur verdict,
   duel entre les gagnants. Le vainqueur reçoit le Symbole d'Or ; tous deux redescendent. Seul gagnant : le sommet
   est à lui.

Les déconnexions en cours d'ascension ne sont pas encore gérées (un joueur parti compte comme éliminé).

### La Mine Effondrée

`js/donjons/mine.js` (plans), `js/donjon/mine.js` (mécaniques), de 2 à 4 joueurs, équipe de niveau 35. Au carreau,
un joueur prend le poste de contrôle (`type: 'poste'`, un seul à la fois, action `poste`) : il voit le plan du niveau
en direct (galeries, barrières, cages, ses coéquipiers), ouvre et ferme les barrières (`type: 'barriere'`, `lien` :
aiguillage qui referme l'autre), et envoie la cage d'un niveau au suivant (`cageVers`). Il ne voit ni les dresseurs
ni les plafonds fissurés (`~`) : passer dessous coûte un cinquième des PV de chaque Pokémon, fait reculer d'un pas et
bouche la galerie pour tout le monde. Les niveaux sont générés par `niveau()` (grille de salles reliées par des
galeries : libre, barrée ou fissurée) ; les tests vérifient qu'il existe toujours un réglage de barrières qui mène à la
cage sans passer sous une fissure. Au fond, le joueur du poste descend et tout le monde affronte Galeking.

### Le Train Fantôme

`js/donjons/train.js` (voitures), `js/donjon/train.js` (mécaniques), en groupe, équipe de niveau 35. Les dalles de la
voiture de queue font partir le train ; l'hôte tient l'horloge (`horloge` : une gare toutes les 3 minutes, terminus à
16), affichée en haut de l'écran. À chaque gare, les voitures de `decroche` se décrochent : qui y est encore saute
sur la voie ferrée (Pokémon sauvages) et remonte par le marchepied dans la dernière voiture accrochée ; la porte
arrière de celle-ci est condamnée. En route : dresseurs qui guettent, voiture-restaurant (soin complet contre
30 secondes d'attente), voiture verrouillée (`requisMax: 2` : deux joueurs sur les dalles, un seul s'il est seul),
fourgon à bagages (caisses à pousser, `caisses: true`, un PC les remet en place). Le Contrôleur Fantôme attend dans
la locomotive ; au terminus sans victoire, tout le monde se retrouve sur le quai.

### Le Temple des Éléments

`js/donjons/temple.js` (salles), `js/donjon/temple.js` (mécaniques) : deux donjons derrière un même hall.

Le Grand Hall (`h0`) : des dresseurs qui se préparent (ils parlent, on ne les combat pas), un vieil homme qui explique
le temple, au centre les statues de Tortank, Dracaufeu et Florizarre en triangle (`statue`, dessinées par
`dessinerStatues` de `voies.js`), et deux portes (`porteHall`). À gauche, la Salle des Dalles (`e1`) : trois joueurs sur les trois dalles
ouvrent la petite porte, le temple à trois (niveaux 20 à 30). À droite, le moine (`moineTemple`) ne laisse passer qu'avec
10 badges (`badgesSolo` ; dans le labo, il propose de passer quand même pour tester) : la Salle de la Dalle d'Or (`eo`)
et sa grande porte (`grandePorte`, refermée derrière soi), le temple en solo (niveaux 50 à 65). Chaque salle a sa
`branche` (`groupe` ou `solo`) ; l'encadré ne montre que celles de la branche où l'on est. Une salle `retour: [salle,
lettre]` ramène devant cette porte par sa sortie `D`.

- À trois : Salle des Trois Portes (`voies`, une personne par porte), un chemin par joueur, une clé au bout
  (`cle:<joueur>` dans la salle du chemin), Salle des Clés (porte aux trois gemmes, `ins:f`, `ins:e`, `ins:p`, puis
  `porte` : il faut les trois clés, même en mode test, où la porte propose de retourner prendre un autre chemin),
  Gardien à trois contre trois (salle `groupe` : ses trois singes niveau 30, puis Tauros niveau 45 à cinq blocs de vie,
  marqué `attend` : il n'entre que quand les trois singes sont K.O.), et la table : trois Poké Balls. Le Gardien reste
  après sa défaite (`reste` : ce qu'il dit alors). Chacun choisit (`choixStarter`) ; quand tous les présents ont choisi,
  l'hôte attribue les choix uniques et départage deux joueurs qui veulent la même par un duel entre joueurs, Pokémon
  soignés (`resoudreStarters`, `starterDuelFin` : le perdant repose sa Poké Ball et ne peut plus la reprendre). À trois
  sur la même, le gagnant affronte le troisième. Dans la Salle des Dalles, un moine (`talisman` : `talismanTemple`)
  donne à chacun le Talisman des Éléments (`TALISMAN`, rangé dans les Objets rares) et un Sac de Quête : le sac du
  joueur reste au moine (`st.sacNormal`), on n'a plus que ce qu'on trouve dans le temple, et on le reprend en sortant
  (le sac de quête et ce qu'il contient sont perdus). Tant qu'on a le Talisman, Coupe, Force,
  Éclate-Roc et Surf marchent sans CS ni badge (`hasField`, `canField` de `js/jeu.js`), parce qu'Odyssée ne les donne
  pas si tôt. Le Gardien le reprend juste après sa défaite, et on le perd en sortant du temple (`tickTalisman`). Une
  fois la récompense prise, parler au Gardien ramène au Grand Hall (`retour` du PNJ, `resteGardien`), à trois comme en
  solo.
- En solo : les mêmes salles, reliées entre elles (voir plus bas), la Carte du Temple (`carteTemple`) donnée sur la
  dalle d'or, un téléporteur dans la Salle des Clés ramène aux
  trois portes ; le Gardien a six Pokémon (Nidoqueen et Nidoking 60, Ronflex 63, Simiabraz, Torterra et Pingoléon 65 à
  trois blocs chacun) ; derrière lui, trois CT à usage unique, dont on ne prend qu'une (`cts`, `ctsChoix` : `fin` pour
  Éruption, Giclédo et Jaillissève ; `tot`, si le donjon arrive plus tôt dans le jeu, pour Surchauffe, Lame de Fond et
  Tempête Verte). Chacune ne s'apprend qu'à un starter du même type que l'attaque (`STARTERS` de `contenu.js` : ceux
  des jeux officiels, des formes du Temple avec leur nouveau type, et d'Odyssée, avec toute leur lignée), même s'il ne
  l'apprend pas d'habitude. Ces attaques, un Pokémon qui ne les apprend pas par niveau ne les apprend qu'avec cette CT
  (`refusCt` : toute autre CT les lui refuse).

Blocs de vie : un Pokémon de dresseur avec `blocs: n` a sa barre découpée en n blocs, et un coup n'en fait jamais
tomber plus d'un (`combat/regles.js`, affichage dans `resume.js`). Équipe d'un PNJ : `[espèce, niveau, { blocs,
attend }]` pour un combat de groupe, `[espèce, niveau, objet, attaques, talent, { blocs }]` pour un combat ordinaire.

Le Feu et la Plante ont trois grandes salles (60 × 44 cases), l'Eau quatre (80 × 60, puis la Mer Intérieure, 72 × 56),
`F1`… `P3` et `E1`… `E4` dans `js/donjons/temple-chemins.js`, dessinées par
`python3 tools/temple-chemins.py [graine]` (ne pas modifier le fichier à la main), les mêmes à trois et en solo :
- Feu : une grotte de lave. Deux barrières `+` et `-` coupent le chemin ; chacune se voit avant son interrupteur (`*`,
  `^`), posé à moins de dix pas. Le rocher `B` qui va dessus est loin : il faut le pousser avec Force sur un long
  trajet à virages (l'outil cherche le trajet à rebours depuis l'interrupteur et garde un départ à 12 poussées au
  moins). Rochers fissurés `m` (Éclate-Roc), lacs de lave et ponts `=`. Dans la troisième salle, la clé est au bout
  d'un tunnel loin de la sortie, derrière une troisième barrière `s` et son interrupteur `i`, avec son propre rocher.
  Un interrupteur où le rocher posé boucherait le passage est décalé d'une ou deux cases (`ecarter_interrupteurs`).
- Eau : un labyrinthe de vingt bassins (8 à 12 rivières à prendre au moins). La sortie n'est jamais dans un coin du haut
  ni au milieu du haut : sur le mur de gauche dans la première salle, en haut (entre le coin et le milieu) dans la
  deuxième, à droite dans la troisième ; sur les côtés, elle s'ouvre au fond d'un petit couloir qui monte de la rive,
  contre un mur, comme celles du haut. Des rivières (`<` `>` `(` `)` : courant vers la gauche, la droite, le haut, le
  bas) emportent le surfeur d'un bassin à l'autre, dans un seul sens (`courant`, chevrons dessinés par
  `dessinerCourants`) ; beaucoup ramènent en arrière. L'outil garde le labyrinthe le plus long où aucun bassin n'est un
  piège : de partout, la sortie reste atteignable. La quatrième salle, la Mer Intérieure, est une grande étendue d'eau
  (`E` : eau à remous, `dessinerRemous`), avec la terre de l'entrée en bas, celle de la sortie en haut d'un côté et un
  îlot de 3 × 3 au centre, où est la clé. Des courants d'une case de large, qui tournent plusieurs fois, relient de
  petites anses d'eau calme. De presque chaque anse en partent deux ou trois : plusieurs routes mènent à l'îlot (6
  courants au moins), puis à la sortie (5 au moins), et de partout on peut encore les rejoindre. Ni objet ni dresseur :
  seulement un dresseur épuisé à l'entrée (`epuise`).
- Plante : un labyrinthe de haies (8 × 6 cellules). Trois passages du chemin sont fermés par des ronces (`t` `d` `g`) ;
  chacune vient d'un arbuste (`r` `y` `q`) aux fleurs de la même couleur, placé tout près derrière la haie (on le voit
  à l'écran depuis les ronces) mais qu'on n'atteint que par un détour. Couper l'arbuste fait tomber ses ronces
  (`couperArbuste`, `syncVegetal`). Dans chaque salle, 5 à 10 vieux petits arbres `C` (Coupe) barrent des passages.
  Dans la troisième salle, la clé est dans le cul-de-sac le plus loin de la sortie, derrière des ronces bleues `n` dont
  l'arbuste `v` demande un grand détour. L'outil vérifie qu'on peut couper les arbustes dans l'ordre.
Dans chaque salle, deux recoins : `x` dans la première zone (avant le premier obstacle), `z` dans la dernière. À trois,
ce sont des culs-de-sac vides. Objets `I` (`OBJETS_SALLES`, les mêmes dans les trois chemins) : Total Soin et Baie
Fraive dans la première salle, Huile, Potion et Baie Oran dans la deuxième, Potion, Baie Prun et Baie Sitrus dans la
troisième. `K` la clé (dernière salle du chemin). En revenant dans une salle, les rochers reprennent leur place (`remiseTemple`) ;
barrières abaissées et arbustes coupés le restent. Une sortie `D` sous l'arrivée ramène à la salle d'avant. Chaque
salle a sa roche (`biome`), pas de Pokémon sauvages.

Dresseurs des chemins : 5 ou 6 par salle (places dans `DRESSEURS` de `temple-chemins.js`, posées par l'outil là où
elles ne gênent rien), de vrais dresseurs d'Odyssée (`trainer`, regard de 4 cases) qui tournent la tête de temps en
temps (`tickDresseurs`) et viennent défier. Classes et répliques dans `DRESSEURS_TEMPLE` : plus de la moitié aiment
l'élément du chemin (montagnards au Feu, marins et pêcheurs à l'Eau, scouts à la Plante), les autres sont venus tenter
l'épreuve ; nageurs sur l'eau (`nage`, sprites `img/temple/nageurs.png` posés dans deux rangées libres de la planche,
`spritesTemple` ; ils voient loin sur l'eau : `regardNageurs`). 1 à 3 Pokémon (`POKEMON_TEMPLE` : niveaux 20 à 25 à
trois, 55 à 60 en solo ; au Feu, 30 % de Roche). Vaincu, un dresseur donne deux objets différents, tirés au hasard
(`BUTIN_TEMPLE`, `butinTemple`, avec une phrase du dresseur) ; battu, on se réveille à l'entrée de la salle (`perduTemple`). Ils reviennent à chaque
nouvelle épreuve (`remiseDresseurs`).

Le solo, chemins mêlés. Les trois portes sont ouvertes. Trois passages secrets (`bouches`, percés par `creuserBouche`)
relient la première salle d'un chemin à la deuxième d'un autre, dans les deux sens : Plante 1 et Eau 2, Eau 1 et Feu 2,
Feu 1 et Plante 2. Chaque bout est une sortie de grotte contre un mur, du côté de la salle qui fait face à l'autre
chemin (la Plante est à droite, l'Eau au milieu, le Feu à gauche), qu'on atteint dès l'entrée de la salle. Côté Plante 1,
un petit lac où l'on surfe ; côté Eau 1, un creux où l'eau s'est évaporée (sable `à`, roche rougie) ; côté Feu 1, un
tunnel de roche grise (`teintes` : la roche d'une case prend un autre biome, `biomesCase`) ; côté Eau 2, de la verdure.
Une salle qui s'y prête mieux à l'envers est retournée (`miroir`, ses dresseurs aussi).
- La sortie de chaque première salle est une grille (`grille`) qui ne s'ouvre que de l'autre côté : arrivé dans la
  deuxième salle (par un passage secret), elle se lève.
- Côté première salle, chaque passage est gardé par un obstacle (`verrou` de la bouche) qui demande l'objet trouvé au
  fond (recoin `z`) de la première salle du troisième chemin : les ronces devant le lac de la Plante avec la Braise
  Éternelle (Feu), la vapeur devant le creux de l'Eau avec la Graine Géante (Plante), les flammes du tunnel du Feu avec
  la Fiole d'Eau Pure (Eau). On l'ouvre d'un côté ou de l'autre.
- La sortie de chaque deuxième salle demande l'objet du fond de la deuxième salle d'un autre chemin : la Pierre
  Ardente (Feu) pour la glace de l'Eau, la Rosée Éternelle (Eau) pour l'arbre mort de la Plante, la Corde de Liane
  (Plante) pour le gouffre du Feu.
On avance dans les trois chemins à la fois, dans l'ordre qu'on veut. Pas de téléporteur dans la Salle des Clés, mais
trois portes en bas (`retourChemin`, Ⓕ Ⓔ Ⓟ) qui ramènent au bout de chaque chemin ; on y arrive devant celle du chemin
qu'on vient de finir. La
Carte du Temple (`carte-temple`, dans le Sac) montre les salles en trois colonnes avec les sorties et les passages
secrets, puis le squelette de chaque salle (sol, eau, entrée, sortie, passages). Tout est gardé dans les drapeaux
`TS:…` de la partie, remis à zéro quand on marche sur la dalle d'or (`resetSolo`, `syncSolo`). Les tests résolvent
chaque salle (rochers, rivières, ronces) et jouent le solo en abrégé : on finit, et pas sans un seul des six objets.

### Les formes du Temple

`js/formes.js` (sans DOM) : des versions alternatives de Pokémon connus, d'un autre type : les lignées des starters de
Kanto (numéros 2010 à 2018 : l'eau devient feu, le feu plante, la plante eau ; évolutions aux mêmes niveaux) et
l'Arceus du Gardien (2023). Les attaques du type d'origine deviennent des attaques du nouveau type, de même catégorie
et de puissance voisine (`forme`). Leurs images (`img/temple/temple-<nom>-f.png`, `-b`, `-i`) viennent des dessins de
l'auteur, réduits en sprites de 80 × 80 (fond retiré, palette limitée, trait sombre ; un dessin déjà en pixel art est
repris case par case). Pas encore de dos dessiné : le dos est la face retournée. Les évolutions finales ne se montrent
pas en dehors du jeu : l'auteur veut les découvrir en jouant.

### Attaques du labo

Dans `contenu.js` (`ATTAQUES`) : Jaillissève (Plante, le pendant d'Éruption et de Giclédo) et Lame de Fond (Eau, le
pendant de Surchauffe et de Tempête Verte). Dans le labo, Éruption, Giclédo et Jaillissève perdent de la force avec les
PV du lanceur (150 × PV / PV max), comme dans les jeux.

### Règles de combat du labo

`js/combat/regles.js`, branché par `installerContenu` : le moteur de combat d'Odyssée n'est pas modifié, le labo
enveloppe ses méthodes (seule la page du labo charge ce fichier). Ce qui s'ajoute :
Le moteur d'Odyssée désigne un Pokémon en jeu par une place `{ side, slot }` (combats en double) : `js/combat/camps.js`
ramène ces places au numéro du camp pour les règles du labo (`parCamp`, `classeParCamp` pour les combats à plusieurs), et en
combat simple le tour passe par le `resolve` et le `useMove` du labo (`resolveAll` redirigé dans `regles.js`).
Fuite : dans le labo, le bouton Fuite marche aussi contre un dresseur ; le combat s'arrête et compte comme gagné (`fuiteGagne`,
`playerAction` de `regles.js`), avec ou sans mode test. Les duels entre joueurs gardent leur abandon.

- attaques : Piège de Roc, Provoc, Sabotage (fait tomber l'objet, rendu après le combat), Demi-Tour (et Change Éclair :
  le joueur choisit qui entre, puis le tour continue ; l'adversaire change tout seul), Cradovague, Clonage, Tacle Lourd,
  Tour Rapide, Nœud Herbe, Malédiction, Vœu, Aromathérapie, Coup Bas, Atterrissage, Éclat Magique, Gyroballe,
  Vent Arrière, Bouclier Royal, Draco Météore, Surf, Poursuite, Prélèvem. Destin, et les effets d'Acrobatie, Choc Psy
  et Lame Sainte ;
- talents : Peau Féérique, Protéen, Déclic Tactique (Forme Assaut d'Exagide), Délestage, Griffe Dure, Corps Maudit,
  Infiltration, Cœur Noble, Miroir Magik ; une Méga prend le talent de sa forme Méga même si la forme de base en a un donné ;
- objets : Veste de Combat, Bouton Fuite, Vulné-Assurance, Lumargile, Orbe Toxique, Roche Humide, Ceinture Pro, et le
  verrou des objets Choix ;
- Puissance Cachée fixée : `m.pc = { t: 'electric', p: 60 }` donne le type et la puissance sans tenir compte des IV.

Les formes de combat (Protéen, Forme Assaut) sont des espèces cachées (`forme` de `regles.js`, n° 40000 et plus), comme les
Méga : l'image reste celle de l'espèce (`visuel`). Les changements de Pokémon en plein tour ne jouent que dans le combat
ordinaire (pas dans les duels entre joueurs ni les combats à plusieurs). Tests : `tools/test-testodyssee.mjs`.

### Ajouts à l'interface

`js/resume.js` : l'objet tenu dans le Résumé d'un Pokémon (ligne ajoutée sous le talent, sans toucher à l'écran
d'Odyssée), et la lettre M pour armer la Méga-Évolution quelle que soit la disposition du clavier (Odyssée lit la
touche physique, celle d'un clavier QWERTY). Dans `testodyssee.css`, les boutons du bandeau de combat se cliquent.

### L'IA des dresseurs sérieux

`js/combat/ia.js`, branché par `installerContenu` : tout dresseur du labo marqué `ai: 'smart'` (champions, dresseurs
des donjons et des arènes, champions d'Odyssée joués dans le labo). Elle ne sait de l'équipe du joueur que ce qu'elle
a vu (types, attaques lancées, talents montrés ou seuls possibles pour l'espèce) et suppose une attaque de 90 de chaque
type d'en face. Chaque tour, avec les calculs du moteur (talents, objets, météo, crans, immunités) : elle achève si
elle peut, change de Pokémon, se protège ou lance Prélèvem. Destin quand elle va tomber, pose pièges, statuts et boosts
seulement sans danger, protège son poseur de météo et le renvoie quand la météo s'arrête (`role: 'climat'` dans les
équipes de `champions.js`, ou un talent de météo). Pas de prédiction des changements du joueur. Après un K.O. ou un
Demi-Tour, elle envoie le meilleur Pokémon contre celui d'en face. Cyclone et Hurlement chassent un Pokémon de dresseur.

### La Place des Champions

`js/donjons/champions.js`, équipes dans `js/champions.js`. Les 23 champions alignés dans l'ordre : les 18 champions
d'arène (Insecte, Feu, Poison, Plante, Roche, Normal, Électrik, Glace, Psy, Combat, Ténèbres, Vol, Spectre, Sol, Fée,
Acier, Dragon, Eau), le Conseil 4 et le Maître. On parle à un champion pour l'affronter. Chaque arène a son niveau
maximum (`NIVEAU_MAX` : 20, 25, 25, 30, 35, 40, 40, 45, 50, 55, 60, 65, 70, 75, 80, 90, 95, 100) : le plus faible Pokémon
du champion est à ce niveau, son as (toujours le dernier) 5 niveaux au-dessus, les autres entre les deux (`auNiveau`,
`ecarts` quand l'ordre d'envoi n'est pas celui des niveaux) ; l'arène 1 garde les niveaux écrits par l'auteur (as au 23).
EV pour l'as seul aux arènes 1 à 4, pour toute l'équipe ensuite. Conseil 4 et Maître au niveau 100.
IV à 31, soin complet sans message après le combat (objets tenus compris). Un champion sans équipe (`equipe: null`)
dit que son équipe n'est pas prête. L'organisatrice prête l'équipe « fin de jeu » au niveau 100 (`fin100` de
`equipes.js`) ou celle d'un champion. Une équipe : `P(espèce, objet, talent, nature, EV, attaques, { pc, shiny, iv })`
(`iv` quand ils ne sont pas tous à 31). Le Conseil 4 a ses équipes : Soleil (Frimas), Relais (Brutus), Distorsion (Spectrel)
et Double (Ombrelle, pensée pour un combat double mais jouée en simple tant que le moteur ne sait pas faire les doubles).
Règles ajoutées pour elles dans `combat/regles.js` : Picots, Toile Gluante, Regard Noir, Flair, Appel Soins, Glas de Soin, Piqûre, Brouhaha (sans les trois tours), Relais, Anneau Hydro, Distorsion, Danse Lune, Gravité, Force Ajoutée
selon les crans, Bluff au premier tour seulement, Poing de Boxe, Rosée Âme, Roche Chaude, Herbe Mental, Ball'Météo, Orbe Flamme, Lance-Soleil sans charge au soleil.
Démétéros Forme Totémique : forme du labo n° 10021 (`DEMETEROS_T` de `champions.js`, invisible des listes comme les Méga ;
images et cri copiés de PokeAPI). L'IA d'une équipe Relais se renforce d'abord et ne passe que ce qu'elle a gagné elle-même.

### Les arènes (prototypes)

Arènes solo, sans transition entre les salles : `js/donjons/arene-insecte.js` et `js/donjons/arene-poison.js`. Règles
sans écran dans `js/donjon/arene-regles.js`, partie dans `js/donjon/arenes.js`. Les cases spéciales sont des objets du
plan (`type`) ; l'état de chaque salle est dans `state.arenes[carte]`, les cases changées dans `state.tiles` ; en
entrant dans l'arène depuis ailleurs, tout reprend comme au début. Le sol de chaque case est dessiné par `m.solArene`
(tuiles de `rendu.js`, ou une tuile d'Odyssée comme `dec_fosse`).

- Arène Insecte, « La Canopée » : la Fourmilière (colonnes de fourmis : flèches d'Odyssée, sens normal depuis le bout
  le plus haut, `inverses` de la salle ; pots de phéromones qui inversent deux colonnes ; cocon à pousser dans un puits ;
  galerie qui s'effondre derrière soi ; PC de remise), la Grande Toile (fils au-dessus du vide, rosée qui glisse, nœuds
  collants, deux leviers, fils de traction, l'araignée qui avance d'une case à chaque pas et ramène au bord de la toile ;
  une chute renvoie dans la Fourmilière, `chute`), la Mue (le soleil le jour, les lucioles la nuit, fleurs-miroirs,
  papillons posés le jour, trois chrysalides, puis la haie de Hector s'ouvre).
- Arène Poison : le Sas de décontamination (quatre douches dans l'ordre de `sas`, trois indices sur le panneau), le
  Marais toxique (jauge de souffle de 12 en haut de l'écran ; vase 1, vase profonde 2 et plus lente, bulles qui crachent 3,
  traînée de Grotadmorv +2, lys qui remplissent ; trois vannes qui vident une zone et en remplissent une autre ; jauge
  vide : retour au dernier lys).

Les tests résolvent chaque salle (recherche en largeur sur tout l'état : position, pots, cocon, galerie ; leviers ;
jour, fleurs et chrysalides ; souffle et vannes) et vérifient qu'on ne passe pas sans la mécanique de la salle. Les
champions et leurs équipes d'arène sont ceux d'Odyssée en attendant les vraies.

### Fonderie aux Plaques

De 2 à 4 joueurs, niveau 60, équipe « fin ». Des plaques de pression (`type: 'plaque'`, `groupes`) lèvent les grilles
(`type: 'grille'`, `groupe`) de leur couleur tant qu'un joueur est dessus ; les groupes sont dans `plaques` du donjon
(`couleur`, `requis` : plaques à tenir en même temps, `garde` : reste levé une fois enclenché). L'hôte regarde quatre fois
par seconde où sont les joueurs et range les groupes ouverts dans les données de la salle (`ouvertes`, `gardes`) ; une
grille ne se referme jamais sur un joueur. Règles sans écran : `js/donjon/plaques.js` ; les tests vérifient que chaque
salle à plaques se traverse à deux et pas seul (`traversable`).
1. **Vestiaire** : dalles (au moins 2 joueurs).
2. **Le Relais** : chacun tient la grille de l'autre, à tour de rôle.
3. **La Balance** : la plaque jaune demande deux joueurs à la fois et son treuil reste levé ; deux dresseurs, puis un relais.
4. **La Chaîne** : les plaques du milieu lèvent deux grilles, on avance à saute-mouton.
5. **Le Creuset** : le chemin se sépare, chaque côté tient la grille de l'autre ; deux dresseurs.
6. **Salle des Moules** : dalles dans quatre recoins, chacun dans un moule.
7. **Haut-Fourneau** : Vulcain, Maître de Forge, et son Heatran, en combat à blocs.

Mode test : une plaque suffit et tout ce qui s'ouvre reste ouvert, pour traverser seul.

### Bastion du Cristal

De 2 à 4 joueurs, niveau 60. Deux salles `defense` : on touche le cristal (`type: 'cristal'`), et les pillards
(`ennemis` du donjon : éclaireurs rapides, rôdeurs, colosses lents qui frappent fort) arrivent par vagues (`vagues` de la
salle, nombres par joueur présent) par les entrées (`type: 'entree'`) et marchent vers le cristal par le plus court
chemin. Un pillard qui passe à côté d'un joueur libre l'engage : il s'arrête et le combat se joue chez ce joueur ; battu,
il disparaît, sinon il repart et le joueur revient à l'entrée de la cour, soigné. Arrivé au cristal, il le frappe
(`degats`). Le cristal à zéro : tout recommence à la première vague. L'hôte fait avancer la défense toutes les
demi-secondes et l'envoie à tous (`djDef`), les issues des combats lui reviennent (`djDefA`). Règles sans écran :
`js/donjon/defense.js`, vérifiées par les tests (sans défenseur le cristal tombe, bien gardé il tient). Une infirmière
(`type: 'soin'`) soigne, entre deux vagues seulement dans les cours.
1. **Poste de garde** : dalles. 2. **Les Remparts** : deux pillards. 3. **La Cour du Cristal** : trois vagues, six entrées.
4. **L'Infirmerie**. 5. **La Tour de Guet** : trois guetteurs. 6. **Le Grand Siège** : trois vagues, huit entrées, des
colosses. 7. **Salle du Trône** : le capitaine Grenat et son Tyranocif, en combat à blocs.

Seul en mode test, les vagues sont à la taille d'un joueur.

### Le mode test

Options du menu, gardées dans le navigateur, partout dans le labo : SAUVAGES : NON coupe les Pokémon sauvages (herbes,
grottes, eau, et les rencontres des donjons : Pokémon qui se promènent au brasier, grottes de la Pyramide, galeries de la Mine) ; TRAVERSER LES MURS
laisse marcher sur toute case de la carte.

Menu MODE TEST (ou `?test` dans l'adresse) : les dalles s'ouvrent avec un seul joueur, toutes les portes des voies
s'ouvrent, ALLER À UNE SALLE mène dans n'importe quelle salle du donjon, chaque combat propose d'être passé (compté
comme gagné), et le journal du Sanctuaire donne tous les nombres et le code de la grande porte.

### Pokémon et objets exclusifs

Dans `js/contenu.js` : une espèce (numéro à partir de 2001, son image dans `img/`) ou un objet (son icône dans `img/`).

## L'île privée

`js/ile/modele.js` (sans DOM : forme de l'île, catalogue, trophées, règles de pose, construction de la carte) et
`js/ile/jeu.js` (dans le jeu). Chaque joueur a son île, la même forme pour tout le monde (plaine et plage). Dans le
labo, elle est gardée dans ce navigateur, sous le nom du joueur (`testodyssee-ile:<nom>`) : on la retrouve d'une
session à l'autre. On y va par « Mon île » dans la liste des lieux ; le capitaine du ponton ramène au choix des lieux.

- La donnée : `{ nom, biome, fixes: { maison, mairie, musee }, travaux: [{ a, x, y }], donjons, musee }`. La carte est
  reconstruite à partir d'elle à chaque visite et après chaque changement (format des retouches d'Odyssée, comme le
  Domaine).
- Mode construction (menu CONSTRUIRE sur l'île, ou l'adjointe de la mairie) : on survole l'île, on pose case par case
  ce qu'on a choisi dans le catalogue (Nature, Mobilier, Bâtiments, Sols, Trophées), on déplace (la maison, la mairie
  et le musée aussi) ou on range. Tout est gratuit pendant les tests. Règles (`posable`) : seulement sur l'herbe,
  pas sur un autre objet, le débarcadère libre, et toujours un chemin du ponton aux portes de la maison, de la mairie
  et du musée.
- Trophées : une statue par badge de la partie et par donjon du labo fini (`trophee` du donjon, à la remise des
  récompenses), chacune avec son `origine` (« En récompense pour avoir… »), lue en s'approchant de la statue ou dans la
  liste de la mairie. Un seul exemplaire : posée sur l'île, au musée, ou en attente.
- Musée : une deuxième zone de construction (`zone: 'musee'`, `ile.musee.travaux`), des salles en enfilade qui
  s'ouvrent au fil des trophées (`sallesMusee` : une de plus tous les quatre, quatre au plus). Chaque article dit où il
  se pose (`zones`) ; les passages entre salles et l'entrée restent libres.
- Décors de plusieurs cases : `couvre` (cases prises autour de la case posée) et `passe` (celles où l'on marche quand
  même : le portique torii, deux poteaux et un passage).
- Mairie : l'adjointe ouvre le mode construction, liste les trophées, renomme l'île, la remet à zéro (les trophées,
  les points, le stock et les salles d'entraînement restent ; ce qui était posé retourne au stock).

- Dispositions (l'adjointe) : jusqu'à six arrangements gardés (`enregistrerDisposition` : bâtiments, objets posés,
  musée). En remettre un (`chargerDisposition`) range d'abord ce qui est posé (les pièges, statues et gardes reviennent
  au stock), puis pose la disposition ; ce qui manque au stock, ou un trophée verrouillé, reste de côté. Avant une
  remise à zéro, l'adjointe propose de garder l'île actuelle.
- Mairie à étages (`etagesMairie`) : l'escalier du rez-de-chaussée monte aux archives, puis au dernier étage, la base
  secrète, avec le coffre-fort (points d'usine et objets du Sac mis à l'abri, `ile.coffre`) et le drapeau de l'île. Ce
  qu'on pourra y voler viendra avec les visites.

### Borne d'arcade, usine à pièges, caserne

`js/ile/usine.js` (sans DOM : pièges, statues piégées, gardes, prix, stock), `js/ile/casse-briques.js` (la borne).
Dans la donnée de l'île : `points`, `stock { article: nombre }`, `statues { 'st:dialga': niveau }`, `plans`, `voirPieges`.

- La borne d'arcade (Loisirs) : un casse-briques. Une brique = 1 point d'usine, un mur fini = 15 de plus
  (`pointsPartie`). En mode test, elle donne aussi 500 points d'un coup. Plus tard, elle ira au casino.
- L'usine à pièges et la caserne (Bâtiments, un exemplaire chacune, `lieu`) : leur porte compte dans la règle du chemin.
  À l'usine, la contremaîtresse vend les pièges et les statues piégées (et les fait monter de 5 niveaux, de 20 à 70) ;
  à la caserne, le recruteur engage les gardes (une spécialité de plus par badge, niveau d'après les badges :
  `typesOuverts`, `niveauGarde`, `equipeGarde`).
- Pièges (`PIEGES`) : trou, éboulement, brume, colle, alarme, renvoi, dégâts I à III (10, 30, 50 % des PV du premier
  Pokémon, jamais K.O.), piège de combat. On marche dessus ; ils ne se dessinent que pendant la construction ou si le
  propriétaire les montre (bouton « 👁 Pièges » en bas à droite, cachés par défaut).
- Défenses : statues de Dialga et de Palkia (boss à trois blocs, joué sur place) et gardes. Les deux regardent dans une
  direction (`dir`, bouton « ↻ Regard » ou touche R pendant la construction) et voient `VUE` cases droit devant. Le garde
  de combat ne guette pas : il vient quand un piège de combat (ou une alarme) de sa salle se déclenche.
- Sur l'île, un piège, une statue ou un garde sort du stock quand on le pose et y revient quand on le range. Rien ne
  se déclenche jamais sur le propriétaire.
- Salles d'entraînement (le technicien de l'usine) : des parcours de une à cinq salles de 15 × 10 cases
  (`construireSalle`, carte `labo:ile:salle`), entrée en bas, escalier en haut (`salleRelie` garde le chemin). On y pose
  tout ce qui est débloqué sans rien dépenser (zone `salle:<parcours>:<salle>`). « Essayer en intrus » : là seulement,
  pièges, statues et gardes se déclenchent sur le propriétaire (`essai`, Pokémon soignés avant et après, un combat
  perdu arrête l'essai). Une salle se colle d'un bloc sur l'île depuis le catalogue du mode construction (`collable`,
  `coller`) : il faut son stock, et les chemins restent libres.

## Ajouter un nouveau type de salle

1. Une règle dans `appliquer()` de `js/donjon/etat.js`, avec ses tests dans `tools/test-testodyssee.mjs`.
2. Ce que voit le joueur dans `js/donjon/jeu.js` (dialogue d'un PNJ, ou vérification à chaque image comme les dalles,
   décidée par l'hôte).

### Le Château de Noirval

Seul ou en groupe (`js/donjons/chateau.js`, mécaniques `js/donjon/chateau.js`, style `chateau` : murs et dalles de
pierre noire dessinés par `js/rendu.js`). Dehors, la Lande de Noirval : le château fort en volumes (`chateauFort` de
`odyssee/js/render/labo3d.js`), et Dame Isaure devant le pont-levis. Dedans, la cour d'honneur (le donjon `donjonCour`
et les quatre tours `tourCour`, cassée ou cachots par `opts`), reliée aux salles par les liens du Bois des Contes
(`liens: true` du donjon : `lien`, `maison`, `escalier`, `ferme` et `texteFerme`).
Grand Hall : à la première entrée, le seigneur Malvoran, Élise et quatre gardes d'élite montent dans la tour centrale
(`sceneSeigneur`, drapeau `scene` de la salle `gh`). Sa porte (`Ш`, `porteCentrale`) a quatre serrures : un sceau au
sommet de chaque tour (`sceau`, état partagé `sceau_<A|B|C|D>` de la salle `gh`, gardé par le dresseur qui a `sceau`).
Tour du Faucon (avant gauche, `a1` à `a6`) : six étages façon Tour Céleste, escaliers d'un coin à l'autre (`ETAGES`,
`MONTE` / `DESCEND`), trois dresseurs par étage, le capitaine et le sceau au sommet, la porte du chemin de ronde (`Ъ`)
qui mènera à la tour cassée. Les trois autres tours sont fermées pour l'instant. Noms provisoires.

### Le Tombeau du Roi Sans Nom

Un donjon solo d'infiltration (`js/donjons/tombeau.js`, mécaniques `js/donjon/tombeau.js`), en style `egypte` (sol de
sable, murs de grès orangé dessinés par `js/rendu.js` et ajoutés à l'atlas d'Odyssée). Les salles sont sombres : une
toile multipliée par-dessus l'image (`eclairerTombeau`) donne une pénombre brun-orangé, éclaircie autour des torches
(`Ϯ`, posées le long des murs du haut par `torches()`), des braseros, des lanternes, du joueur et des moines. `lumiere`
d'une salle : `vive` (la Caverne d'Ali Baba) ou `noire` (le -4).

Dehors, la Vallée des Rois Oubliés : la façade (temple du pharaon, battants de bronze fermés) et sa porte officielle sont fermées, derrière un
cordon et trois gardiens, plus un quatrième juste devant la porte ; des touristes (`TOURISTES`), des passants (`PASSANTS`). Le ruinemaniac indique l'entrée des
pilleurs, explique qu'il faut le sceptre du roi pour ouvrir sa sépulture, demande qu'on lui rapporte le trésor contre une
récompense ; si l'on accepte, il explique le plan (`planRuinemaniac`, qu'il répète si on le lui demande) et donne la Clé Antique (`cle-ruinemaniac`) et la Carte du Tombeau (`carte-tombeau`, du -1 au -4 : liste
`CARTE`). La roche fissurée du bord droit (`porte`, parmi `roches`) se pousse avec Force : elle roule d'une case (`decale`)
et laisse voir une échelle (`trou` dans la salle s1). `devant` : où les moines jettent ceux qu'ils attrapent.

Étages (les salles se relient par des passages `lien` : `vers` la salle, `cible` la marque d'en face ; `porte` : la
porte de fer, ouverte par la Clé Antique dans les deux sens) :
- -3, Repaire des Brigands (`b3`, la première salle) et la Caverne d'Ali Baba (`b4a`, à l'est). Le repaire vit :
  une table de dés tenue par le croupier, une table de cartes, deux brigands qui marchandent, un faux-monnayeur à
  l'atelier, un comptable sur ses coffres, un brigand qui dort contre le mur (`dort` : des « Zzz »). Les brigands (`brigand`) n'attaquent jamais ; ceux qui ont un `combat` le proposent,
  autant de fois qu'on veut, et soignent après. Ali Baba (`boutique`) vend la liste `boutique` (alibis `desc` et
  répliques `replique` dans `contenu.js`) ; seule la Seringue Somnifère sert.
- Le passage du -4 (`N` du repaire) est bouché par deux brigands (`portier`) : sans le sceptre, ils ne laissent pas
  passer ; avec, il faut les battre l'un après l'autre (`duel` de b3), puis ils remarquent le sceptre, ameutent tout le
  repaire, et on file au -4 (`passe` de b3 : ils ne sont plus là).
- -2, Galeries des Moines (`s2`) et -1, Crypte du Sceptre (`s1`) : plans et rondes générés par
  `node tools/tombeau-gardes.mjs [graine]` (`js/donjons/tombeau-gardes-plans.js`, ne pas le modifier à la main).
  Une ronde (`gardes` de la salle) est une liste de points `[x, y, ...regards]` ; le moine marche de l'un à l'autre
  au rythme de l'horloge (`PAS`, `js/donjons/tombeau-gardes.js`) et regarde devant lui avec sa lanterne
  (`vueGarde` : droit devant, puis une case de chaque côté à partir de la troisième). Qui y passe se fait courir
  dessus et jeter dehors, et le sceptre retourne sur son socle. On endort un moine en lui parlant sans être vu, une
  seringue en poche ; ils se réveillent tous quand on quitte la salle (`dorment`). Le gardien du sceptre (`relique`)
  ne bouge pas et surveille l'entrée de sa chambre : on passe par le couloir de service pour se glisser derrière lui.
  Le générateur et `test-testodyssee.mjs` vérifient (`sansEtreVu`) qu'on traverse sans être vu, à toute heure.
- Le passage (scène des portiers) : ton premier Pokémon force le passage, la voûte s'effondre (`passe` de b3 :
  le passage est muré au -3, un éboulement bouche la sortie du -4).
- -4 à -7 (`p4` à `p7`, `lumiere: 'noire'`) : longues salles des pilleurs de Sable-Noir. Ils n'attaquent que si l'on a le
  sceptre (ils s'en étonnent), sinon ils se moquent. Au -7 (`piege`), passé le milieu de la salle avec le sceptre, le sable
  mouvant : le sous-chef Vipère prend le sceptre et remonte (`vol` de p7 : 1) ; on se débat aux flèches. Tant que le
  sceptre est volé, une grille (`¤`) ferme la sortie du -7 (« je dois remonter reprendre le sceptre »). Au -4, devant
  l'éboulement, le sous-chef se sait pris au piège et défie le joueur ; battu, il rend le sceptre (`vol` : 2).
- À partir de là (`apres` des PNJ, des corps et des mourants), au -6 et au -7 les pilleurs se battent contre les
  morts-vivants (`lutteur` contre `lutte`). -8 et -9 (`m8`, `m9`) : l'hécatombe. Les morts-vivants (`mortvivant`, sprite
  `spectrel`) sont des abominations du labo (`ABOMINATIONS` de `contenu.js`, sans capture possible) : ils regardent
  autour d'eux, marchent lentement sur qui passe devant eux, et se combattent comme des Pokémon sauvages. Corps (`ɠ`)
  et mourants (`ɑ`, quelques mots chacun) : des brigands couchés (`gisant_*`).
- -10 (`g10`) : la grande salle, la porte scellée (`Ж`) et le chef Khamsin. Il se lamente, voit le second sceptre,
  attaque ; battu, il laisse le Sceptre Jumeau ; les deux sceptres ouvrent la porte (`ouverte` de g10), qui mène au -11.
- -11 (`g11`, `sepulture()`, salle `sepulture: true`, sans torches ajoutées) : la sépulture, bien plus grande que le -10,
  dans le noir complet ; une fois ouverte, on franchit la porte scellée en marchant. Au centre le sarcophage du roi (`ǂ`), autour cinq torches éteintes (`ȶ`), plus loin cinq brasiers (`Ϙ`)
  et une inscription devant chacun (`Ϟ`) ; brasier, inscription et torche sont numérotés par leur place sur le cercle
  (`numeroCercle`). Chaque inscription donne un casse-tête qui allume son brasier
  (`feux` de g11) ; la salle s'éclaire d'un cran par brasier (`lumiereSepulture`). Au cinquième : la caméra regarde
  l'autel (`camera`, `finCamera` : `view.update` décalé), les torches s'allument une à une, le sarcophage s'ouvre
  (`torches`, `ouvert`) ; on y lance le combat contre le Roi Sans Nom (`EQUIPE_ROI` de `champions.js`, niveau 55, `battu`).
  Son équipe s'ouvre sur Zoroark déguisé en Ectoplasma (talent Illusion, dans `combat/regles.js` : une espèce cachée
  garde ses vrais types, l'écran rejoue la fin de l'illusion par l'événement `illusion`, branché dans `js/jeu.js`) ;
  Tutankafer a Momie (le talent de qui le frappe au contact devient Momie jusqu'à la fin du combat ou au changement).
  Les cinq casse-têtes (`donjon/jeux-tombeau.js`, sans DOM, écran dans `donjon/jeux-tombeau-ecran.js`), dans l'ordre
  des brasiers : le puzzle à neuf pièces (la fresque `img/tombeau/fresque.png`), le solitaire (pyramide de 16 billes,
  il doit en rester une), les tours de Hanoï (4 disques), le blocage façon Rush Hour (sortir le sarcophage d'or,
  31 glissements au moins) et les dalles-soleils façon Lights Out (5 × 5). Chacun est résolu par les tests.
  Images provisoires : `sarcophage`, `sarcophage_ouvert`, `torche_off`, `brasier` et `brasier_on` (ceux des Miroirs).
  En combat, le roi a le portrait du pharaon d'Odyssée ; son sarcophage (fermé, ouvert avec sa momie, vide quand il est debout) et les brasiers de l'autel viennent de PixelForge (`tools/pixelforge/donjon.py`, 32 pixels par case, liste `DENSITE_2` de `contenu.js`).
  Mêmes dessins pour les brasiers des stèles ; torchères des murs (`torchere`), porte scellée du -10 (`porte_egypte`) et trésor
  de la sépulture (montagnes et tas d'or, coffres, jarres : `tools/pixelforge/tresor.py`) viennent aussi de PixelForge.
  Les morts-vivants ont tous l'allure de la goule ; leurs images de combat en sont tirées, teintées par espèce.
  Au -3, le passage gardé par Gros-Bras et Lame-Fine se voit dans la roche (`passageVu` de la salle).

Dessins d'Odyssée repris : les morts-vivants sont la goule et la momie, le Roi Sans Nom se dresse hors du sarcophage
sous les traits du pharaon (`roiDebout`, le combat garde son image), le tombeau vu de dehors est le temple du pharaon
(modèle `temple`, porte fermée) et la Pyramide de l'Ascension le modèle `pyramide` (porte de deux cases, `portes2`).

L'aide de Khamsin (-11) : battu au -10, il demande à voir le trésor. Au troisième brasier, il arrive par l'entrée
(`arriveeKhamsin`) et se poste à côté du sarcophage (`khamsinPlace`, drapeau `khamsin` de g11). On lui demande de
simplifier ou de résoudre les billes ou les dalles-soleils (`aide` : `simple` ou `resout`) ; à la stèle suivante de ces
deux-là, un instant de noir, il est à côté (`khamsinStele`). Simplifié : `SIMPLIFIES` de `jeux-tombeau.js` (7 billes,
dalles mélangées de 2 coups), gardé pour cette stèle (`simples`). En mode test, chaque casse-tête peut être passé.

Les salles du -4 au -9 viennent de `python3 tools/tombeau.py [graine]` (`js/donjons/tombeau-salles.js`, ne pas le
modifier à la main). Images :
`python3 tools/tombeau-images.py` (`img/tombeau/`). Le Pendentif Maudit et le Monocle de Vérité (objets de
`contenu.js`, action `artefact` d'`etat.js`) sont gardés pour un autre donjon.

### Le Bois des Contes

Seul ou à plusieurs, sans mécanique de groupe (`joueurs: groupe`, `contes: true`), niveaux 40 à 45. Plans dans
`js/donjons/contes.js`, mécaniques dans `js/donjon/contes.js`. Les salles en plein air (`dehors: true` d'une salle :
sol d'herbe ou `solDehors`, murs d'arbres ou de haies `mur`, `zoneOpts` pour la zone : thème, ombre, Pokémon sauvages)
sont prises en charge par `donjon/plan.js`. Passages (`lien`, comme au Tombeau) ; une `maison` est un bâtiment
d'Odyssée posé sur sa marque, dont la porte mène à la salle `vers`.
- Labyrinthe des Haies (`lab`, 49 × 49, généré ; `haies: true` : les buissons deviennent de hautes haies, `img/contes/haie0-2.png`) : entrée en bas depuis l'Orée des Contes, clairière vide au centre, cinq
  sorties avec leur pancarte (Hansel et Gretel, Chaperon rouge, Pinocchio, Jack, Boucle d'or).
- Le labyrinthe (`lab`, 97 × 97, `LABYRINTHE`) : en plein jour (`nuit` ne sert plus qu'aux cailloux). Sur la place devant l'entrée (dehors, `SACS_PLACE`), cinq sacs de cailloux de couleur (`CAILLOUX`), un par joueur.
  Touche W (code `KeyZ`, libre dans Odyssée) ou bouton du journal : poser un caillou à ses pieds, ou reprendre le sien.
  État dans la salle `lab` : `sac_<joueur>`, `k<x>_<y>` (n° de couleur + 1, 0 = repris) ; tout le groupe voit les cailloux
  (`dessinerCailloux` de `js/rendu.js`, dessinés par-dessus les haies, qui cachent le sol des allées horizontales).
  La haie d'enceinte s'ouvre devant chaque sortie.
- Haies du labyrinthe (`haies: true`) : `haie0` à `haie2` de face ; une haie qui en a une autre devant elle ne montre que
  son dessus (`haiev`, et `haien` pour le bout du fond), pour qu'une haie verticale soit une barre continue.
- Hansel et Gretel : la clairière (`hg0`), le hall, son salon et la cuisine (`hg1`), le jardin (`hgj`), trois étages (`hg2` à
  `hg4`), le grenier fermé à clé (`hg5`, Hansel et Gretel). Rien de ce que lit le joueur ne dit « sorcière » : c'est
  la vieille dame. Le manoir en pain d'épice (15 × 8, trois étages), le puits et la cabane à outils du jardin sont des modèles en
  volumes de PixelForge (`odyssee/js/render/contes3d.js` : `painEpice`, `puitsJardin`, `cabaneOutils`) ; une salle
  pose ses décors en volumes par `batiments` (modèle, coin, emprise, texte), une maison par `modele`, `w`, `d`, `door`.
  la vieille dame. Étages, pièces, débarras et jardin sont écrits par `js/donjons/contes-maison.js` :
  - le hall et les couloirs sont en style `manoir` (`js/rendu.js` : parquet sombre, tapisserie rouge damassée sur un
    lambris, plafond de poutres) ; `tapis` d'une salle : des rectangles du plan couverts d'un tapis rouge bordé d'or
    (`poserTapis` de `donjon/plan.js`, tuiles `tapis_*`) ; objets `mur: true` avec `tenture` : tapisserie, portrait ou
    porte, peints sur la face du mur (`poserTenture`, `poserPorteManoir`), dessin d'enfant (`Ʋ`, `poserDessin`) ;
  - les chambres d'enfants (styles `fille` et `garcon` : papier peint rose à fleurs ou bleu à étoiles, lambris blanc,
    parquet clair) ont un tapis rose ou bleu (cinquième élément d'un rectangle de `tapis`) et des dessins au mur ;
  - un étage = un long couloir droit, de gauche à droite, dix portes de manoir dans le mur du fond (on les ouvre en leur
    faisant face : `porte` d'un lien) ; chaque porte mène à une pièce, au-dessus du couloir, qui a sa carte. Les
    escaliers alternent : celui de gauche arrive à gauche du couloir du dessus, celui de droite à droite (1er : on
    arrive à droite, on monte à gauche ; 2e : l'inverse ; 3e : la porte du grenier est à gauche) ;
  - les pièces décidées sont dans `PIECES` (étage, rang de la porte depuis la gauche, plan avec `◘` pour la porte, dans
    le mur du bas, `S` juste au-dessus) :
    armurerie (armures, râteliers et enclume dessinés par `tools/pixelforge/armurerie.py`, panoplies `Ʌ` au mur), chambre de la vieille dame et débarras au 1er, chambres de garçon et de fille au 2e, bibliothèque au 3e ; les
    autres sont de petites pièces vides (`VIDE`) ;
  - le débarras (style `manoir`) : une immense pièce dans la pénombre (`sombre`, classe `penombre`), du bas vers le
    haut quatre allées séparées par des murs de vieilleries (malles, caisses, tonneaux, armoires, étagères, miroirs `ɰ`,
    tableaux `ŧ`) ; chaque mur n'a qu'un passage, bouché par un barrage de meubles à pousser avec Force (`BARRAGES`,
    trouvés par recherche ; meubles `Ⓚ` caisse, `Ⓡ` tonneau, `Ⓜ` miroir, `Ⓢ` chaise, `Ⓧ` cartons, `Ⓣ` table) ; des
    meubles libres dans les allées ; au fond, le casse-tête `NOEUD_DEBARRAS` et le chaudron. Les allées sont tirées
    d'une graine et vérifiées : chacune mène du passage d'en bas à celui d'en haut (`DEBARRAS.etapes`) ;
  - le potager du jardin : deux blocs séparés par cinq colonnes d'herbe ; dans chacun, trois rangs de dix légumes
    séparés par un rang de terre, trois rangs d'herbe, trois autres rangs (carottes et citrouilles, pommes de terre et
    oignons ; `type: 'legume'`), sur de la terre brune (`type: 'terre'`, `m.terre`, tuile `sol_terre` de `js/rendu.js`).
  La vieille dame demande de l'aide pour son repas par vagues de missions (`vagues` du donjon ; état dans la salle
  `hg1` : `accepte`, `vague`, `m_<mission>` ; la liste s'affiche dans le journal, `panneauContes`). Vague 1, « Préparer
  le feu » : le bois (un Pokémon niché dans le bûcher), l'eau (le seau coincé du puits, casse-tête `PUITS`), le
  chaudron (au débarras), le four (du bois, puis trois soufflets dans l'ordre de la recette, `ORDRE_SOUFFLETS`). Les
  vagues 2 et 3, la clé du grenier et le combat restent à faire.
  Meubles à pousser (`type: 'meuble'`, `sprite`) : des rochers de Force dessinés en meubles (`m.blocs`, suivis par
  `setTile` de `js/jeu.js`) ; ils reviennent en place quand on entre dans la salle ou en examinant un meuble une fois
  Force active. `js/donjon/meubles.js` (sans DOM) : solveur des salles à meubles pour les tests. Images (puits,
  bûches, chaudron, soufflet, légumes, jouets) : `python3 tools/contes-images.py`.
- Le Petit Chaperon rouge (`cr1` à `cr4`) : deux salles de forêt sombre (60 × 45, générées : allées, clairières, hautes
  herbes, dresseurs qui restent après leur défaite), la clairière, la maison de Mère-Grand (le loup dans le lit,
  combat ; Mère-Grand dans l'armoire).
- Jack et le haricot magique (`jk0` à `jk3`) : le potager, la tige (générée : le vide `_`, feuilles fragiles `ᶠ` qui
  tombent une fois quittées et repoussent après une chute, paliers `ᴘ`), les nuages, le château du géant endormi
  (plancher qui grince `ᴄ` : au troisième bruit il se réveille et attaque), la poule aux œufs d'or.
- Pinocchio (`pn0` à `pn4`) : la plage, la gorge (le souffle de la baleine repousse au dernier abri `ᴀ` qui n'y est
  pas), l'estomac (les épaves `ᴇ` s'enfoncent si l'on s'y arrête), l'épave (quatre matelots de bois, un menteur
  dont le nez s'allonge si on lui demande « Tu es sûr ? », la clé dans un des quatre coffres, la marionnette
  Fil-de-Fer), la cabine de Geppetto (le bûcher, l'éternuement, retour sur la plage).
- Boucle d'or (`bo0`) : la maison des trois ours, fermée pour l'instant.

### Le Barrage de Roche-Haute

**L'auteur découvre ce donjon en jouant : ne pas lui en décrire le contenu (voir le cahier des charges des donjons).**

Solo, équipe « Fin de jeu », niveaux 55 à 64. Huit salles séparées (`js/donjons/barrage.js`, mécaniques
`js/donjon/barrage.js`), dessinées et vérifiées par `python3 tools/barrage.py` dans `js/donjons/barrage-salles.js`
(ne pas le modifier à la main ; `python3 tools/barrage.py voir [salles]` les montre en texte). L'outil rejoue tout le
donjon (niveau de l'eau, leviers, clé, courant, rocher, vannes) : on finit, on ne reste jamais coincé, chaque obstacle
demande sa solution, chaque objet est atteignable. Dessins : `python3 tools/pixelforge/barrage.py` (`img/barrage/`),
sols de béton, de vase et de tuyaux dans `rendu.js` (style `barrage`).

- Niveau du réservoir (`niveau` : haut ou bas, aux pupitres) : chaque case `~ r e` et chaque conduite suit
  (`appliquerBarrage`) ; un objet au fond d'un bassin n'existe qu'à sec. Courants : `apresPasBarrage` ; plaqué contre
  un rocher sans eau calme à côté, on est ramené au quai d'entrée de la salle.
- État du donjon dans la salle `hall` (`eb`, `majB`) : leviers, clé du local, courant, rotations des tuyaux
  (`fluxTuyaux`), vannes de crue (`ORDRE_VANNES`), trappe, porte de contrôle, objets pris.
- Dresseurs : `DRESSEURS_BARRAGE` (places dans le plan), restent après leur défaite (`resteApres`) et donnent un objet
  (`BUTIN_BARRAGE`). Le rocher du canal reprend sa place en revenant dans la salle (`remiseBarrage`).
- `tools/test-testodyssee.mjs` vérifie les étapes, les passages, les tuyaux et l'ordre des vannes.

### Le Mont Givrécime

Une montagne enneigée pour l'aventure solo, pas un donjon : ni groupe, ni boss, ni état partagé. Dix grandes salles
(`js/mont/plans.js`, dessinées par `python3 tools/mont.py [graine]`, ne pas modifier à la main), tantôt dehors (pentes,
corniches, sommet : neige, sapins, rochers, herbes enneigées, falaises en plateaux de roche), tantôt dedans (grottes de
glace : stalagmites, lacs à surfer, rochers fissurés, rochers à pousser). Dans chaque salle, des replats ou des cavités
reliés par des sentiers et des galeries qui tournent, des boucles, des culs-de-sac et des tunnels avec un objet au fond,
des rebords qu'on ne passe qu'en descendant (dehors), deux ou trois dresseurs.

Les salles se relient par `LIENS` (`[salle basse, salle haute, sorte, marque]`) : `bord` (sentier qui sort par le bord
de la carte), `bouche` (entrée de grotte dans une falaise, sortie au bord de la grotte), `echelle` (d'une grotte à
l'autre). La même marque (0 à 9, puis a à d) est posée dans les deux salles. Plusieurs chemins mènent au sommet :
`test-testodyssee.mjs` vérifie qu'en retirant n'importe quel lien, il reste atteignable, et que depuis chaque arrivée
on atteint toutes les sorties, les objets et les dresseurs. Pokémon sauvages, objets et dresseurs de chaque salle :
`js/mont/mont.js`. On y entre par la liste du labo, ou `?lieu=mont:0`.

## Passer un lieu dans Odyssée

La carte construite par `plan.js` est une carte d'Odyssée ordinaire (`GameMap`). Pour l'intégrer : l'ajouter dans
`odyssee/js/world/` (comme les lieux de `quetes.js`), poser une entrée sur la grande carte, et brancher les règles du
groupe dans `odyssee/js/net/`.
