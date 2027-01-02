/* Contenu du site : éléments, circuits et constructions. x vers l'est, y vers le haut, z vers le sud. */
function plan(ecrire) {
  const blocs = [], etapes = []; let courant = -1;
  const P = (t, x, y, z, o) => { blocs.push({ t, x, y, z, ...o, e: Math.max(0, courant) }); };
  const F = (t, x0, y0, z0, x1, y1, z1, o) => { for (let y = y0; y <= y1; y++) for (let z = z0; z <= z1; z++) for (let x = x0; x <= x1; x++) P(t, x, y, z, o); };
  const E = (titre, texte) => { etapes.push({ titre, texte }); courant++; };
  const V = (x0, y0, z0, x1 = x0, y1 = y0, z1 = z0) => { for (let i = blocs.length; i--;) { const b = blocs[i]; if (b.x >= x0 && b.x <= x1 && b.y >= y0 && b.y <= y1 && b.z >= z0 && b.z <= z1) blocs.splice(i, 1); } }; // laisse un trou
  ecrire(P, F, E, V); return { blocs, etapes };
}
const SOL = { deco: 1 };

const ELEMENTS = [
  { id: 'bloc', ic: 'pierre', nom: 'Les blocs et le courant', cat: 'Transporter', court: 'Un bloc plein laisse passer le courant, mais pas toujours de la même façon.',
    faits: [['Bloc alimenté fort', 'par un levier, une torche dessous, un répéteur, un comparateur ou un observateur'], ['Bloc alimenté faible', 'par de la poudre posée dessus ou qui pointe vers lui'], ['Portée', '1 bloc : le bloc voisin seulement']],
    texte: ['Un bloc plein et opaque (pierre, terre, planches…) devient « alimenté » quand un composant lui envoie du courant. Il active alors les lampes, pistons et portes qui le touchent.', 'La différence importante : un bloc alimenté fort rallume la poudre qui le touche. Un bloc alimenté faible ne la rallume pas.'],
    inter: ['Le verre, les dalles basses et les escaliers ne transmettent rien. Pratique pour isoler deux fils.', 'Un bloc de slime conduit, un observateur ou un piston non.'],
    piege: 'Un mécanisme s’active « tout seul » ? Cherche un bloc alimenté juste à côté.',
    essai: 'Touche le levier : il alimente fort la pierre, qui allume la poudre, puis la lampe.',
    demo: P => { P('levier', 0, 1, 0, { at: 'e' }); P('pierre', 1, 1, 0); P('poudre', 2, 1, 0); P('lampe', 3, 1, 0); solDemo(P, 0, 0, 3, 0); } },
  { id: 'poudre', ic: 'poudre', nom: 'Poudre de redstone', cat: 'Transporter', court: 'Le fil électrique. Le signal faiblit d’un cran à chaque bloc.',
    faits: [['Portée', '15 blocs, puis plus rien'], ['Force du signal', 'de 15 à 0, −1 par bloc'], ['Vitesse', 'instantanée'], ['Monte et descend', '1 bloc à la fois, en escalier']],
    texte: ['Pose-la au sol pour relier une source à un mécanisme. Plus elle est claire, plus le signal est fort.', 'Elle alimente le bloc sous elle et ce vers quoi elle pointe. Une poudre isolée pointe dans les quatre directions.'],
    inter: ['Deux poudres côte à côte se relient toujours. Laisse un bloc d’écart entre deux circuits.', 'Un bloc plein posé au-dessus d’une marche coupe la montée.', 'Pour aller au-delà de 15 blocs, ajoute un répéteur.'],
    piege: 'Une ligne qui longe une lampe sans pointer vers elle ne l’active pas. Un piston, si : sur PS4, le fil se tourne vers lui.',
    craft: 'Se mine sous terre (minerai de redstone, pioche en fer), surtout tout au fond.',
    essai: 'Touche le levier. La 15e poudre est encore allumée, la 16e est éteinte, et la lampe du bout aussi.',
    demo: P => { P('levier', 0, 1, 0); for (let i = 1; i <= 16; i++) P('poudre', i, 1, 0); P('lampe', 17, 1, 0); solDemo(P, 0, 0, 17, 0); } },
  { id: 'repeteur', ic: 'repeteur', nom: 'Répéteur', cat: 'Transporter', court: 'Remet le signal à 15, le retarde et ne le laisse passer que dans un sens.',
    faits: [['Portée', 'relance le signal pour 15 blocs'], ['Retard', '0,1 à 0,4 s (L2 pour régler)'], ['Sens', 'unique : entrée derrière, sortie devant']],
    texte: ['Place-en un avant que le fil ne s’éteigne, donc tous les 15 blocs au plus.', 'Il sert aussi à décaler deux actions, par exemple deux pistons qui ne doivent pas bouger en même temps.'],
    inter: ['Il prend le courant à travers un bloc : bloc derrière alimenté = répéteur allumé.', 'Un répéteur allumé qui pointe dans son flanc le verrouille : il garde son état.'],
    piege: 'Posé à l’envers, il bloque tout. La torche mobile est du côté de l’entrée.',
    craft: '3 pierres lisses + 2 torches de redstone + 1 poudre',
    essai: 'Allume le levier et regarde les lampes s’allumer l’une après l’autre. Touche un répéteur pour changer son retard.',
    demo: P => { P('levier', 0, 1, 1); for (let i = 1; i <= 3; i++) { P('poudre', i * 2 - 1, 1, 1); P('repeteur', i * 2, 1, 1, { f: 'e', delai: 4 }); P('lampe', i * 2 - 1, 1, 0); } P('lampe', 7, 1, 1); solDemo(P, 0, 0, 7, 1); } },
  { id: 'comparateur', ic: 'comparateur', nom: 'Comparateur', cat: 'Mesurer', court: 'Lit le contenu d’un coffre et compare deux signaux.',
    faits: [['Lit', 'coffre, entonnoir, four, tonneau, ampoule en cuivre, gâteau…'], ['Signal', '0 si vide, 1 dès le premier objet, 15 si plein'], ['Retard', '0,1 s'], ['Modes', 'comparaison (torche avant éteinte) ou soustraction (allumée)']],
    texte: ['Posé contre un coffre, il envoie un signal d’autant plus fort que le coffre est rempli.', 'Avec un signal sur le côté : en comparaison, il laisse passer l’arrière s’il est au moins aussi fort que le côté. En soustraction, il envoie arrière moins côté.'],
    inter: ['Sa sortie garde la force mesurée, alors que le répéteur remet à 15.', 'Formule : 1 + 14 × (remplissage), arrondi en dessous.'],
    piege: 'Un signal de 1 ou 2 s’éteint après 1 ou 2 poudres. Place un répéteur juste derrière si tu veux aller plus loin.',
    craft: '3 pierres lisses + 3 torches de redstone + 1 quartz du Nether',
    essai: 'Touche le coffre pour le remplir : le signal va plus ou moins loin.',
    demo: P => { P('coffre', 0, 1, 0, { sig: 0, cycle: [[0, 'Coffre vide'], [1, 'Quelques objets'], [5, 'Un quart plein'], [8, 'À moitié plein'], [15, 'Coffre plein']] }); P('comparateur', 1, 1, 0, { f: 'e' }); for (let i = 2; i < 17; i++) P('poudre', i, 1, 0); for (const i of [3, 6, 9, 15]) P('lampe', i, 0, 0); for (const i of [0, 1, 2, 4, 5, 7, 8, 10, 11, 12, 13, 14, 16]) P('brique', i, 0, 0, SOL); } },
  { id: 'levier', ic: 'levier', nom: 'Levier et boutons', cat: 'Déclencher', court: 'Le levier reste allumé. Le bouton revient tout seul.',
    faits: [['Levier', 'allumé ou éteint, sans limite de temps'], ['Bouton en pierre', '1 seconde'], ['Bouton en bois', '1,5 seconde, une flèche peut l’activer'], ['Portée', 'le bloc qui le porte + les 6 blocs voisins']],
    texte: ['Les deux donnent un signal 15. Le bloc sur lequel ils sont fixés est alimenté fort : tu peux donc cacher le fil derrière un mur.'],
    inter: ['Levier : pour ce qui doit rester ouvert. Bouton : pour une porte qui se referme ou un wagonnet qui part.', 'Un bouton + une ampoule en cuivre = un interrupteur à bouton.'],
    piege: 'Casser le bloc porteur casse aussi le levier ou le bouton.',
    craft: 'Levier : 1 bâton + 1 cobblestone. Bouton : 1 pierre ou 1 planche.',
    essai: 'Touche le levier, puis le bouton, et compare.',
    demo: P => { P('levier', 0, 1, 0); P('poudre', 1, 1, 0); P('lampe', 2, 1, 0); P('bouton', 0, 1, 2); P('poudre', 1, 1, 2); P('lampe', 2, 1, 2); solDemo(P, 0, 0, 2, 2); } },
  { id: 'plaque', ic: 'plaque', nom: 'Plaques de pression', cat: 'Déclencher', court: 'S’activent quand on marche dessus.',
    faits: [['En pierre', 'joueurs et créatures seulement'], ['En bois', 'tout, même un objet jeté'], ['En or (légère)', '+1 de signal par objet ou créature'], ['En fer (lourde)', '+1 de signal par dizaine'], ['Durée', 'tant qu’on est dessus, puis environ 1 s']],
    texte: ['Parfaites devant une porte. Elles alimentent fort le bloc du dessous : le fil peut passer deux blocs sous tes pieds, invisible.'],
    inter: ['Une plaque collée à une porte en fer l’ouvre sans aucun fil.', 'Les monstres aussi appuient dessus. À l’extérieur de la maison, préfère un bouton.'],
    piege: 'En bois, un objet tombé dessus la garde enfoncée.',
    craft: '2 pierres ou 2 planches ou 2 lingots, côte à côte',
    essai: 'Touche la plaque : la lampe cachée sous le sol s’allume.',
    demo: P => { P('plaque', 0, 2, 0); P('pierre', 0, 1, 0); P('poudre', 0, 0, 0); P('poudre', 1, 0, 0); P('lampe', 2, 0, 0); for (let x = 0; x < 3; x++) P('brique', x, -1, 0, SOL); } },
  { id: 'crochet', ic: 'crochet', nom: 'Crochet et ficelle', cat: 'Déclencher', court: 'Un fil tendu, presque invisible, qui détecte le passage.',
    faits: [['Longueur', 'jusqu’à 40 ficelles entre deux crochets'], ['Signal', '15, sur les deux crochets'], ['Durée', 'tant qu’on touche la ficelle, puis 0,5 s']],
    texte: ['Fixe deux crochets face à face, puis tends la ficelle entre les deux. Tout ce qui la traverse déclenche le signal.'],
    inter: ['Le bloc qui porte le crochet est alimenté fort : le circuit se cache derrière le mur.', 'Couper la ficelle aux cisailles ne déclenche rien. La casser à la main déclenche.'],
    craft: '2 crochets : 1 lingot de fer + 1 bâton + 1 planche',
    essai: 'Touche la ficelle : la lampe s’allume.',
    demo: P => { P('pierre', 0, 1, 0); P('crochet', 1, 1, 0, { at: 'w' }); for (let x = 2; x < 6; x++) P('fil', x, 1, 0, { f: 'e' }); P('crochet', 6, 1, 0, { at: 'e' }); P('pierre', 7, 1, 0); P('lampe', 8, 1, 0); solDemo(P, 0, 0, 8, 0); } },
  { id: 'cible', ic: 'cible', nom: 'Cible', cat: 'Déclencher', court: 'Donne un signal quand une flèche la touche.',
    faits: [['Signal', '1 au bord, 15 en plein centre'], ['Durée', '1 s pour une flèche ou un trident, 0,4 s pour le reste']],
    texte: ['Un bouton à distance : tire dessus pour ouvrir une porte de l’autre côté d’un ravin.'],
    inter: ['La poudre se dirige toujours vers une cible. On s’en sert pour orienter un fil.'],
    craft: '1 botte de foin + 4 poudres de redstone',
    essai: 'Touche la cible pour tirer une flèche.',
    demo: P => { P('cible', 0, 1, 0); P('poudre', 1, 1, 0); P('lampe', 2, 1, 0); solDemo(P, 0, 0, 2, 0); } },
  { id: 'capteur', ic: 'capteur', nom: 'Capteur de lumière', cat: 'Mesurer', court: 'Sait s’il fait jour ou nuit.',
    faits: [['Signal', '0 à 15 selon la hauteur du soleil'], ['Mode nuit', 'L2 en le visant : il devient bleuté'], ['Condition', 'doit voir le ciel']],
    texte: ['En mode jour, il donne du courant quand il fait clair. En mode nuit, c’est l’inverse : idéal pour l’éclairage automatique.'],
    inter: ['Posé directement sur une lampe, il l’allume sans fil.', 'La pluie et l’orage baissent le signal.'],
    craft: '3 verres + 3 quartz + 3 dalles en bois',
    essai: 'Touche un capteur pour passer du jour à la nuit. À gauche le mode jour, à droite le mode nuit.',
    demo: P => { P('lampe', 0, 1, 0); P('capteur', 0, 2, 0); P('lampe', 2, 1, 0); P('capteur', 2, 2, 0, { inv: 1 }); solDemo(P, 0, 0, 2, 0); } },
  { id: 'sculk', ic: 'sculk', nom: 'Capteur de sculk', cat: 'Mesurer', court: 'Entend les bruits et les mouvements autour de lui.',
    faits: [['Portée', '8 blocs, 16 pour la version calibrée'], ['Durée du signal', '1,5 s'], ['Signal', 'plus fort quand le bruit est proche']],
    texte: ['Il réagit aux pas, aux portes, aux blocs posés, aux projectiles… Une porte peut s’ouvrir à ton approche, sans plaque.'],
    inter: ['Marcher accroupi ne fait pas de bruit.', 'La laine arrête les vibrations : entoure-le de laine pour limiter ce qu’il entend.', 'Un comparateur derrière lui dit quel type de bruit il a entendu.'],
    piege: 'Il entend aussi tes propres pistons. Mets de la laine entre eux et lui.',
    craft: 'Ne se fabrique pas : dans les profondeurs, avec un outil Toucher de soie.',
    essai: 'Touche le capteur pour faire du bruit.',
    demo: P => { P('sculk', 0, 1, 0); P('poudre', 1, 1, 0); P('lampe', 2, 1, 0); solDemo(P, 0, 0, 2, 0); } },
  { id: 'torche', ic: 'torche', nom: 'Torche de redstone', cat: 'Alimenter', court: 'Allumée en permanence, elle s’éteint quand son bloc reçoit du courant.',
    faits: [['Signal', '15 autour d’elle et vers le haut'], ['Ne donne rien', 'au bloc qui la porte'], ['Retard', '0,1 s']],
    texte: ['C’est l’inverseur : courant dans le bloc = torche éteinte. Pas de courant = torche allumée.', 'Elle alimente fort le bloc posé juste au-dessus. En alternant torche et bloc, on fait monter un signal.'],
    inter: ['Allumée trop souvent en peu de temps (8 fois en 3 s), elle grille un moment.'],
    piege: 'Une torche sous un entonnoir le bloque. C’est voulu dans le trieur, gênant ailleurs.',
    craft: '1 bâton + 1 poudre de redstone',
    essai: 'Touche le levier : la torche s’éteint, et la lampe aussi.',
    demo: P => { P('levier', 0, 1, 0, { at: 'e' }); P('pierre', 1, 1, 0); P('torche', 2, 1, 0, { at: 'w' }); P('lampe', 3, 1, 0); solDemo(P, 0, 0, 3, 0); } },
  { id: 'bloc-redstone', ic: 'bloc_redstone', nom: 'Bloc de redstone', cat: 'Alimenter', court: 'Une source de courant qu’un piston peut déplacer.',
    faits: [['Signal', '15 en permanence, sur les 6 côtés'], ['Portée', 'ce qui le touche']],
    texte: ['Il ne s’éteint jamais. Son intérêt : poussé par un piston, il allume ou coupe un circuit selon sa position.'],
    inter: ['Posé sous un rail de propulsion, il l’alimente sans levier.', 'Il n’alimente pas à travers un bloc de pierre voisin.'],
    craft: '9 poudres de redstone',
    essai: 'Touche le levier : le piston éloigne le bloc de redstone, et les lampes changent.',
    demo: P => { P('levier', 0, 1, 1); P('piston_collant', 1, 1, 1, { f: 'e' }); P('bloc_redstone', 2, 1, 1); P('lampe', 2, 1, 0); P('lampe', 3, 1, 0); solDemo(P, 0, 0, 3, 1); } },
  { id: 'lampe', ic: 'lampe', nom: 'Lampe à redstone', cat: 'Agir', court: 'Éclaire quand elle reçoit du courant.',
    faits: [['Lumière', '15, le maximum'], ['Allumage', 'immédiat'], ['Extinction', 'après 0,2 s']],
    texte: ['S’utilise pour l’éclairage, ou comme témoin pour voir si un fil est alimenté.'],
    inter: ['C’est un bloc plein : elle transmet le courant à ses voisins comme la pierre.'],
    craft: '1 pierre lumineuse + 4 poudres de redstone', essai: 'Touche le levier.',
    demo: P => { P('levier', 0, 1, 0); P('lampe', 1, 1, 0); solDemo(P, 0, 0, 1, 0); } },
  { id: 'ampoule', ic: 'ampoule', nom: 'Ampoule en cuivre', cat: 'Agir', court: 'Change d’état à chaque impulsion : une mémoire toute faite.',
    faits: [['Un appui', 'allume. L’appui suivant éteint.'], ['Lue par un comparateur', '15 allumée, 0 éteinte'], ['Lumière', '15 neuve, 4 très oxydée'], ['Version', '1.21 et plus']],
    texte: ['Relie-la à un bouton : tu as un interrupteur. Avec un comparateur derrière, ce bouton commande n’importe quel mécanisme.'],
    inter: ['Elle ne transmet pas le courant à ses voisins.', 'De la cire l’empêche de s’oxyder.'],
    craft: '4 ampoules : 3 blocs de cuivre + 1 bâton de Blaze + 1 poudre', essai: 'Touche le bouton plusieurs fois.',
    demo: P => { P('bouton', 0, 1, 0); P('poudre', 1, 1, 0); P('ampoule', 2, 1, 0); P('comparateur', 3, 1, 0, { f: 'e' }); P('lampe', 4, 1, 0); solDemo(P, 0, 0, 4, 0); } },
  { id: 'piston', ic: 'piston_collant', nom: 'Piston et piston collant', cat: 'Agir', court: 'Pousse des blocs. Le collant les ramène.',
    faits: [['Force', '12 blocs au maximum'], ['Course', '1 bloc'], ['Collant', 'ramène 1 bloc, ou un groupe collé par du slime'], ['Durée', '0,1 à 0,15 s']],
    texte: ['Alimenté, il sort sa tête et pousse ce qui est devant. Sans courant, il la rentre.', 'Il casse au passage les plantes, torches, poudres, pastèques et citrouilles : c’est la base des fermes automatiques.'],
    inter: ['Il ne pousse pas l’obsidienne, la bedrock, ni un piston déjà sorti. Sur PS4, il pousse les coffres, fours et entonnoirs. Sur Java, non.', 'Sur PS4, un fil de poudre qui passe à côté d’un piston se tourne vers lui et l’active. Garde un bloc d’écart.', 'Beaucoup de tutoriels Java ne marchent pas sur PS4 : ils comptent sur des pistons activés à distance (« quasi-connexion ») ou qui lâchent leur bloc.'],
    piege: 'Il ne reçoit pas de courant par sa face avant.',
    craft: '3 planches + 4 cobblestones + 1 lingot de fer + 1 poudre. Collant : + 1 boule de slime.',
    essai: 'Touche le levier, deux fois. Le bloc du piston normal reste loin, l’autre revient.',
    demo: P => { P('levier', 1, 1, 1); P('piston', 1, 1, 0, { f: 'e' }); P('piston_collant', 1, 1, 2, { f: 'e' }); P('planche', 2, 1, 0); P('planche', 2, 1, 2); solDemo(P, 1, 0, 4, 2); } },
  { id: 'slime', ic: 'slime', nom: 'Blocs de slime et de miel', cat: 'Agir', court: 'Collent les blocs voisins : un piston en bouge tout un groupe.',
    faits: [['Collent', 'les blocs des 6 côtés'], ['Limite', '12 blocs en tout, slime compris'], ['Entre eux', 'le miel et le slime ne se collent pas']],
    texte: ['Poussé ou tiré par un piston, un bloc de slime entraîne ce qui le touche. C’est ce qui permet les machines volantes et les grandes portes.'],
    inter: ['L’obsidienne ne colle pas : utile pour poser un mécanisme sans qu’il parte avec le décor.', 'On rebondit sur le slime, on colle au miel.'],
    piege: 'Le slime emporte aussi le sol qu’il touche. Laisse un vide ou de l’obsidienne dessous.',
    craft: 'Slime : 9 boules de slime. Miel : 4 fioles de miel.', essai: 'Touche le levier : trois blocs avancent d’un coup.',
    demo: P => { P('levier', 0, 2, 0); P('piston_collant', 1, 2, 0, { f: 'e' }); P('slime', 2, 2, 0); P('planche', 2, 3, 0); P('brique', 2, 2, 1); P('planche', 2, 2, -1); P('brique', 0, 1, 0, SOL); P('brique', 1, 1, 0, SOL); for (let x = 0; x < 4; x++) for (let z = -1; z < 2; z++) P('obsidienne', x, 0, z, SOL); } },
  { id: 'observateur', ic: 'observateur', nom: 'Observateur', cat: 'Mesurer', court: 'Surveille un bloc et envoie une impulsion dès qu’il change.',
    faits: [['Surveille', 'le bloc juste devant son visage'], ['Signal', '15, par l’arrière (point rouge)'], ['Durée', '0,1 s'], ['Retard', '0,1 s']],
    texte: ['Il voit une plante pousser, un bloc posé ou cassé, une porte qui s’ouvre, une poudre qui change. Il ne voit pas les coffres se remplir.'],
    inter: ['Déplacé par un piston, il envoie aussi une impulsion. C’est le moteur des machines volantes.', 'Deux observateurs face à face font une horloge très rapide.'],
    piege: 'Le visage va vers ce que tu surveilles, le point rouge vers le circuit.',
    craft: '6 cobblestones + 2 poudres + 1 quartz', essai: 'Touche le levier : l’observateur voit la poudre changer, à l’allumage et à l’extinction.',
    demo: P => { P('levier', 0, 1, 0); P('poudre', 1, 1, 0); P('observateur', 2, 1, 0, { f: 'w' }); P('poudre', 3, 1, 0); P('lampe', 4, 1, 0); solDemo(P, 0, 0, 4, 0); } },
  { id: 'distributeur', ic: 'distributeur', nom: 'Distributeur et dropper', cat: 'Agir', court: 'Sortent un objet à chaque impulsion.',
    faits: [['Contenance', '9 cases, tirage au hasard'], ['Distributeur', 'utilise l’objet : flèche tirée, eau versée, armure mise'], ['Dropper', 'lâche l’objet, ou le met dans un coffre'], ['Rythme', '1 objet par impulsion']],
    texte: ['Avec un seau d’eau, le distributeur verse l’eau à la première impulsion et la reprend à la deuxième. C’est la clé de la ferme à blé.'],
    inter: ['Laisser le courant allumé ne suffit pas : il faut une nouvelle impulsion à chaque fois.', 'De la poudre posée dessus l’alimente directement.'],
    piege: 'De la poudre qui passe devant ou derrière lui sans pointer vers lui ne l’active pas.',
    craft: 'Distributeur : 7 cobblestones + 1 arc + 1 poudre. Dropper : pareil sans l’arc.', essai: 'Appuie sur le bouton une fois, puis une deuxième.',
    demo: P => { P('distributeur', 0, 1, 0, { f: 's', jet: 3 }); P('bouton', 0, 2, 0); solDemo(P, 0, 0, 0, 4); } },
  { id: 'entonnoir', ic: 'entonnoir', nom: 'Entonnoir', cat: 'Agir', court: 'Aspire les objets au-dessus et les pousse dans un coffre.',
    faits: [['Débit', '2,5 objets par seconde'], ['Aspire', 'le bloc juste au-dessus, coffre ou objets au sol'], ['Pousse', 'là où pointe son bec'], ['Contenance', '5 cases']],
    texte: ['Pose d’abord le coffre. Au sol, sans voler, accroupis-toi (Rond), vise le côté du coffre et appuie sur L2 : le bec se tourne vers lui.', 'Pour le suivant, reste accroupi et vise le côté du premier entonnoir. Mis bout à bout, ils transportent les objets.', 'Pour poser une dalle dessus, accroupis-toi aussi et vise le dessus de l’entonnoir. Sinon, L2 l’ouvre au lieu de poser la dalle.'],
    inter: ['Alimenté en redstone, il s’arrête : il n’aspire plus et ne pousse plus.', 'Il ramasse à travers les blocs pas tout à fait pleins : boue, sable des âmes, dalle basse.', 'Entonnoir au-dessus d’un four = à cuire. Sur le côté = combustible. Dessous = résultat.'],
    piege: 'Un entonnoir qui ne marche pas est souvent mal tourné, ou alimenté par un fil voisin. On ne peut pas le tourner : casse-le et repose-le.',
    craft: '5 lingots de fer + 1 coffre', essai: 'Touche le levier : le point rouge montre que l’entonnoir est bloqué.',
    demo: P => { P('coffre', 0, 3, 0); P('entonnoir', 0, 2, 0, { f: 'e' }); P('entonnoir', 1, 2, 0, { f: 'd' }); P('coffre', 1, 1, 0); P('pierre', 0, 1, 0, SOL); P('levier', 0, 2, 1); P('pierre', 0, 1, 1, SOL); solDemo(P, 0, 0, 1, 1); } },
  { id: 'rails', ic: 'rail_prop', nom: 'Rails', cat: 'Agir', court: 'Accélérer, freiner et détecter les wagonnets.',
    faits: [['Vitesse', '8 blocs par seconde au maximum'], ['Propulsion allumée', 'accélère. Éteinte, elle freine et arrête.'], ['Une source alimente', 'le rail touché + 8 rails de propulsion à la suite'], ['Espacement', '1 rail de propulsion tous les 38 blocs à plat, wagonnet occupé'], ['En montée', '1 tous les 2 à 4 blocs']],
    texte: ['Le rail de propulsion remplace le moteur. Avec un bloc plein au bout de la voie, il fait démarrer un wagonnet arrêté.', 'Le rail détecteur donne un signal 15 quand un wagonnet passe : lampe, porte, aiguillage.'],
    inter: ['Un wagonnet vide freine bien plus vite qu’un wagonnet occupé. Rapproche les rails de propulsion pour lui.', 'Seuls les rails normaux font des virages.'],
    piege: 'Un rail de propulsion oublié sans courant bloque toute la ligne.',
    craft: '6 rails de propulsion : 6 lingots d’or + 1 bâton + 1 poudre. 6 détecteurs : 6 fer + 1 plaque en pierre + 1 poudre.', essai: 'Appuie sur le bouton : le wagonnet part et allume la lampe au passage.',
    demo: P => { P('pierre', 0, 1, 0); P('bouton', 0, 2, 0); P('rail_prop', 1, 1, 0, { f: 'e', wagon: 1 }); for (let x = 2; x < 9; x++) P(x === 5 ? 'rail_detect' : 'rail', x, 1, 0, { f: 'e' }); P('lampe', 5, 1, 1); P('rail_prop', 9, 1, 0, { f: 'e' }); P('pierre', 10, 1, 0); solDemo(P, 0, 0, 10, 0); P('brique', 5, 0, 1, SOL); } },
  { id: 'porte', ic: 'porte_fer', nom: 'Portes et trappes', cat: 'Agir', court: 'S’ouvrent avec du courant. En fer, uniquement comme ça.',
    faits: [['En bois', 'à la main ou au courant'], ['En fer', 'au courant seulement'], ['Alimentation', 'n’importe quel bloc touchant le haut ou le bas']],
    texte: ['La porte en fer résiste aux zombies et ne s’ouvre pas à la main. Il lui faut un bouton, une plaque ou un levier.'],
    inter: ['Une porte arrête l’eau, même ouverte : utile pour entrer dans un ascenseur à bulles.', 'Un portillon ou une trappe se commande pareil.'],
    craft: '3 portes en fer : 6 lingots de fer. 3 en bois : 6 planches.', essai: 'Touche le bouton.',
    demo: P => { P('porte_fer', 1, 1, 0, { f: 's' }); P('brique', 0, 1, 0); P('brique', 0, 2, 0); P('brique', 2, 1, 0); P('brique', 2, 2, 0); P('bouton', 2, 1, 1, { at: 'n' }); solDemo(P, 0, 0, 2, 1); } },
];
function solDemo(P, x0, z0, x1, z1) { for (let x = x0; x <= x1; x++) for (let z = z0; z <= z1; z++) P('brique', x, 0, z, SOL); }

const CIRCUITS = [
  { id: 'inverseur', nom: 'Inverseur (NON)', court: 'Allumé quand l’entrée est éteinte.', usage: 'Une porte fermée tant qu’on ne marche pas sur la plaque, une lampe qui s’éteint quand on ouvre.',
    comment: ['Le levier alimente un bloc. La torche accrochée à ce bloc s’éteint. Sans courant, elle se rallume.'], essai: 'Touche le levier : la lampe s’éteint.',
    plan: (P, F, E) => { E('L’entrée', 'Pose la pierre, puis le levier contre elle.'); P('pierre', 1, 1, 0); P('levier', 0, 1, 0, { at: 'e' }); E('La sortie', 'Accroche la torche de l’autre côté de la pierre, puis la lampe.'); P('torche', 2, 1, 0, { at: 'w' }); P('lampe', 3, 1, 0); solDemo(P, 0, 0, 3, 0); } },
  { id: 'ou', nom: 'OU : deux commandes', court: 'Une seule commande sur deux suffit.', usage: 'Un bouton de chaque côté d’une porte.',
    comment: ['Les deux leviers rejoignent la même ligne de poudre. Si l’un est allumé, la ligne l’est aussi.'], essai: 'Essaie un levier, puis l’autre, puis les deux.',
    plan: (P, F, E) => { E('Les deux entrées', 'Un levier à chaque bout.'); P('levier', 0, 1, 0); P('levier', 4, 1, 0); E('La ligne commune', 'Relie-les avec de la poudre, et mets la lampe au milieu.'); for (const x of [1, 2, 3]) P('poudre', x, 1, 0); P('poudre', 2, 1, 1); P('lampe', 2, 1, 2); solDemo(P, 0, 0, 4, 2); } },
  { id: 'et', nom: 'ET : double sécurité', court: 'Il faut les deux commandes en même temps.', usage: 'Une salle secrète qui demande deux leviers, une machine avec une sécurité.',
    comment: ['Chaque levier éteint une torche. Tant qu’une torche reste allumée, la poudre du milieu alimente le bloc central.', 'Quand les deux sont éteintes, le bloc central n’a plus de courant. La torche de sortie s’allume.'], essai: 'La lampe ne s’allume qu’avec les deux leviers.',
    plan: (P, F, E) => { E('Trois blocs en ligne', 'Pose trois pierres côte à côte.'); F('pierre', 0, 1, 0, 2, 1, 0); E('Les deux leviers', 'Un levier derrière chaque pierre du bord.'); P('levier', 0, 1, -1, { at: 's' }); P('levier', 2, 1, -1, { at: 's' }); E('Le dessus', 'Une torche sur chaque bord, de la poudre au milieu.'); P('torche', 0, 2, 0); P('torche', 2, 2, 0); P('poudre', 1, 2, 0); E('La sortie', 'Une torche devant la pierre du milieu, puis la lampe.'); P('torche', 1, 1, 1, { at: 'n' }); P('lampe', 1, 1, 2); solDemo(P, 0, -1, 2, 2); } },
  { id: 'memoire', nom: 'Mémoire (bascule RS)', court: 'Un bouton allume, l’autre éteint, et ça reste.', usage: 'Retenir qu’une alarme a sonné, démarrer et arrêter une machine avec deux boutons.',
    comment: ['Deux torches se surveillent : quand l’une est allumée, elle éteint l’autre.', 'Un bouton éteint « sa » torche un instant. L’autre prend le relais et garde la place, même après le bouton.'], essai: 'Appuie sur un bouton, puis sur l’autre.',
    plan: (P, F, E) => { E('Le premier côté', 'Une pierre avec une torche accrochée au sud.'); P('pierre', 1, 1, 0); P('torche', 1, 1, 1, { at: 'n' }); E('Le deuxième côté', 'La même chose, retournée, en diagonale.'); P('pierre', 3, 1, 2); P('torche', 3, 1, 1, { at: 's', on: false }); E('Les deux liaisons', 'Chaque torche alimente la pierre d’en face.'); P('poudre', 1, 1, 2); P('poudre', 2, 1, 2); P('poudre', 3, 1, 0); P('poudre', 2, 1, 0); E('Commandes et témoin', 'Un bouton sur chaque pierre, et une lampe contre une torche.'); P('bouton', 0, 1, 0, { at: 'e' }); P('bouton', 4, 1, 2, { at: 'w' }); P('lampe', 0, 1, 1); solDemo(P, 0, 0, 4, 2); } },
  { id: 'interrupteur', nom: 'Interrupteur à bouton', court: 'Un appui allume, un autre éteint.', usage: 'Commander n’importe quel mécanisme avec un bouton discret. Version 1.21 et plus.',
    comment: ['L’ampoule en cuivre change d’état à chaque impulsion. Le comparateur lit son état et envoie 15 ou 0.'], essai: 'Appuie plusieurs fois sur le bouton.',
    plan: (P, F, E) => { E('Le bouton et l’ampoule', 'Relie le bouton à l’ampoule avec une poudre.'); P('bouton', 0, 1, 0); P('poudre', 1, 1, 0); P('ampoule', 2, 1, 0); E('La lecture', 'Le comparateur colle son arrière à l’ampoule. Devant, branche ce que tu veux commander.'); P('comparateur', 3, 1, 0, { f: 'e' }); P('poudre', 4, 1, 0); P('lampe', 5, 1, 0); solDemo(P, 0, 0, 5, 0); } },
  { id: 'horloge', nom: 'Horloge', court: 'Un signal qui clignote sans fin.', usage: 'Tirer des flèches ou des feux d’artifice en continu, faire clignoter un phare.',
    comment: ['La torche alimente une boucle de poudre et de répéteurs qui revient dans son propre bloc. Elle s’éteint donc elle-même, puis se rallume.', 'Le levier alimente le bloc en permanence : la torche reste éteinte, l’horloge s’arrête.'], essai: 'Touche un répéteur pour changer la vitesse, le levier pour tout arrêter.',
    plan: (P, F, E) => { E('Le cœur', 'Une pierre avec une torche à l’est et le levier dessus.'); P('pierre', 2, 1, 0); P('torche', 3, 1, 0, { at: 'w' }); P('levier', 2, 2, 0); E('L’aller', 'Poudre devant la torche, puis un répéteur vers l’ouest, réglé sur 4.'); P('poudre', 3, 1, 1); P('repeteur', 2, 1, 1, { f: 'w', delai: 4 }); E('Le retour', 'Fais le tour avec trois poudres, et ramène le signal dans la pierre avec un répéteur.'); P('poudre', 1, 1, 1); P('poudre', 0, 1, 1); P('poudre', 0, 1, 0); P('repeteur', 1, 1, 0, { f: 'e', delai: 4 }); E('Le témoin', 'Une lampe contre la torche.'); P('lampe', 4, 1, 0); solDemo(P, 0, 0, 4, 1); } },
  { id: 'monter', nom: 'Faire monter un signal', court: 'Une tour d’un bloc de côté, sans escalier.', usage: 'Commander un mécanisme à l’étage quand il n’y a pas la place pour un escalier de poudre.',
    comment: ['Une torche alimente fort le bloc du dessus. Sur ce bloc, une autre torche s’éteint, et ainsi de suite.', 'Chaque torche inverse le signal. Avec un nombre pair de torches, il arrive en haut dans le bon sens.'], essai: 'Touche le levier en bas : la lampe du haut suit.',
    plan: (P, F, E) => { E('Le départ', 'Une pierre avec le levier contre elle.'); P('pierre', 1, 1, 0); P('levier', 0, 1, 0, { at: 'e' }); E('Premier étage', 'Une torche, puis une pierre.'); P('torche', 1, 2, 0); P('pierre', 1, 3, 0); E('Deuxième étage', 'Encore une torche. Pour aller plus haut, continue par deux.'); P('torche', 1, 4, 0); P('lampe', 1, 5, 0); solDemo(P, 0, 0, 1, 0); } },
];

const CONSTRUCTIONS = [
  { id: 'porte-fer', nom: 'Porte en fer automatique', cat: 'Portes et passages', niveau: 1, edition: 'Java et Bedrock', temps: 'court', essai: 'Touche une plaque : la porte s’ouvre.',
    usage: 'S’ouvre quand tu arrives, se referme derrière toi. Les zombies ne peuvent pas la casser.',
    comment: ['Chaque plaque touche le bas de la porte. Quand tu marches dessus, elle lui envoie directement du courant : pas un seul fil.', 'Quand tu quittes la plaque, le courant s’arrête et la porte se referme.'],
    conseils: ['Dehors, remplace la plaque par un bouton : un monstre qui passe sur la plaque ouvrirait la porte.', 'Entoure la porte de blocs solides, sinon on passe à côté.'],
    panne: ['La porte s’ouvre dans le mauvais sens ? Casse-la et repose-la depuis l’autre côté.'],
    roles: { plaque: 'Ouvre la porte dès qu’on marche dessus.', porte_fer: 'Elle ne s’ouvre qu’avec du courant.', brique: 'Mur et sol. N’importe quel bloc convient.' },
    plan: (P, F, E) => { E('Le sol', 'Pose une bande de 5 blocs sur 3. Si tu as déjà un sol, garde-le.'); F('brique', 0, 0, -1, 4, 0, 1); E('Le mur', 'Monte le mur sur 3 blocs, avec un trou de 1 × 2 au milieu.'); F('brique', 0, 1, 0, 1, 2, 0); F('brique', 3, 1, 0, 4, 2, 0); F('brique', 0, 3, 0, 4, 3, 0); E('La porte', 'Place-toi au sud et pose la porte dans le trou.'); P('porte_fer', 2, 1, 0, { f: 's' }); E('Les plaques', 'Une plaque devant, une derrière, collées à la porte.'); P('plaque', 2, 1, 1); P('plaque', 2, 1, -1); } },

  { id: 'porte-pistons', nom: 'Porte à pistons 2 × 2', cat: 'Portes et passages', niveau: 2, edition: 'Java et Bedrock', temps: 'moyen', essai: 'Touche une plaque : le mur s’ouvre.',
    usage: 'Un mur de pierre qui s’ouvre en deux devant toi. Les fils sont cachés sous le sol et dans les côtés.',
    comment: ['Au repos, deux torches cachées (une de chaque côté) alimentent quatre pistons collants : ils sont sortis, la porte est fermée.', 'Une plaque alimente le bloc sous tes pieds, qui allume la poudre du dessous. Cette poudre éteint les deux torches. Les pistons rentrent et tirent les blocs de porte.', 'Quand tu pars, les torches se rallument et la porte se referme.'],
    conseils: ['Choisis pour la porte le même bloc que ton mur : elle devient invisible.', 'La poudre sous le sol ne doit toucher aucun autre circuit.'],
    panne: ['Un seul côté bouge : vérifie que la poudre arrive bien jusqu’au bloc qui porte la torche de l’autre côté.', 'Le piston du haut ne bouge pas : il manque la poudre posée sur la pierre, au-dessus de la torche.', 'La porte s’ouvre à l’envers : les pistons doivent se regarder, tête vers le passage.'],
    roles: { torche: 'Garde la porte fermée. Elle s’éteint quand la poudre alimente son bloc.', piston_collant: 'Pousse un bloc de porte, et le ramène.', poudre: 'Sous le sol : transmet l’ordre des plaques. En haut : alimente le piston supérieur.', planche: 'Bloc de porte, celui qui se déplace.', pierre: 'Bloc du circuit : ne le remplace pas par du verre.', brique: 'Sol et habillage. Choisis ton bloc plein préféré.' },
    plan: (P, F, E) => {
      E('Creuse la tranchée', 'Sous le futur sol, il faut 1 bloc de vide pour les fils. Pose le fond de la tranchée, 8 blocs de long sur 3 de large.'); F('brique', 0, -2, 0, 7, -2, 0); F('brique', 3, -2, -1, 4, -2, -1); F('brique', 3, -2, 1, 4, -2, 1);
      E('Les deux pierres des torches', 'Une à chaque bout de la tranchée.'); P('pierre', 0, -1, 0); P('pierre', 7, -1, 0);
      E('Le fil sous le sol', 'Une ligne de poudre entre les deux pierres, plus deux poudres de chaque côté au milieu, sous les futures plaques.'); for (let x = 1; x < 7; x++) P('poudre', x, -1, 0); for (const x of [3, 4]) for (const z of [-1, 1]) P('poudre', x, -1, z);
      E('Les torches', 'Une torche de redstone debout sur chaque pierre du bout.'); P('torche', 0, 0, 0); P('torche', 7, 0, 0);
      E('Le sol', 'Recouvre tout, sauf les deux torches. Ce sol doit être en blocs pleins.'); F('brique', 1, 0, 0, 6, 0, 0); F('brique', 0, 0, -1, 7, 0, -1); F('brique', 0, 0, 1, 7, 0, 1);
      E('Au-dessus des torches', 'Une pierre juste au-dessus de chaque torche, et une poudre sur chaque pierre.'); P('pierre', 0, 1, 0); P('pierre', 7, 1, 0); P('poudre', 0, 2, 0); P('poudre', 7, 2, 0);
      E('Les pistons', 'Deux pistons collants l’un sur l’autre de chaque côté, tête vers le passage. Ils sortent tout de suite : c’est normal.'); for (const y of [1, 2]) { P('piston_collant', 1, y, 0, { f: 'e' }); P('piston_collant', 6, y, 0, { f: 'w' }); }
      E('Les blocs de porte', 'Pose un bloc contre chacune des quatre têtes sorties. À la première ouverture, les pistons collants les emporteront avec eux.'); for (const y of [1, 2]) { P('planche', 2, y, 0); P('planche', 5, y, 0); }
      E('Les plaques', 'Deux plaques devant et deux derrière, face au passage.'); for (const x of [3, 4]) for (const z of [-1, 1]) P('plaque', x, 1, z);
      E('L’habillage', 'Cache les pistons derrière un mur, devant et derrière, puis ferme le dessus.'); for (const z of [-1, 1]) { F('brique', 0, 1, z, 2, 3, z, { mur: 1 }); F('brique', 5, 1, z, 7, 3, z, { mur: 1 }); F('brique', 3, 3, z, 4, 3, z, { mur: 1 }); } F('brique', 0, 3, 0, 7, 3, 0, { mur: 1 });
    } },

  { id: 'ascenseur', nom: 'Ascenseur à bulles', cat: 'Portes et passages', niveau: 1, edition: 'Java et Bedrock', temps: 'court', essai: 'Touche un bloc pour savoir à quoi il sert.',
    usage: 'Monte et descend très vite entre deux étages, sans échelle ni redstone. Tu peux le faire aussi haut que tu veux.',
    comment: ['Dans une colonne d’eau, le sable des âmes crée des bulles qui te propulsent vers le haut. Le bloc de magma crée un courant qui t’aspire vers le bas.', 'La porte en bois retient l’eau même quand elle est ouverte : tu entres au sec.'],
    conseils: ['Toute la colonne doit être en sources d’eau, pas en eau qui coule. Astuce : plante des algues (kelp) du bas jusqu’en haut, elles transforment l’eau en sources. Casse-les ensuite.', 'En bas de la colonne de descente, sors vite ou accroupis-toi : le magma brûle.', 'On respire dans les colonnes de bulles.'],
    panne: ['Pas de bulles : une case contient de l’eau qui coule. Refais l’astuce des algues.', 'Le sable des âmes ne convient pas pour planter les algues ? Pose d’abord de la terre, et remplace-la à la fin.'],
    roles: { sable_ames: 'Fait monter.', magma: 'Fait descendre.', eau: 'Doit être une source à chaque étage.', porte_bois: 'Retient l’eau et sert d’entrée.', verre: 'Paroi. Tout bloc solide convient.', planche: 'Palier du haut.' },
    plan: (P, F, E) => {
      E('Les deux moteurs', 'Pose le sable des âmes et le magma, avec un bloc entre les deux.'); P('sable_ames', 1, 0, 0); P('magma', 3, 0, 0); for (const x of [0, 2, 4]) P('brique', x, 0, 0); F('brique', 0, 0, 1, 4, 0, 1); F('brique', 0, 0, -1, 4, 0, -1);
      E('Les entrées', 'Une porte en bois devant chaque colonne.'); P('porte_bois', 1, 1, 1, { f: 's' }); P('porte_bois', 3, 1, 1, { f: 's' });
      E('Les parois', 'Monte des murs étanches tout autour, jusqu’à l’étage voulu (ici 8 blocs).'); for (let y = 1; y <= 8; y++) { for (const x of [0, 2, 4]) P('verre', x, y, 0); for (const x of [1, 3]) { P('verre', x, y, -1); if (y > 2) P('verre', x, y, 1); } }
      E('L’eau', 'Verse un seau en haut de chaque colonne. Plante des algues du bas vers le haut, puis casse-les : toute la colonne devient source.'); for (let y = 1; y <= 8; y++) { P('eau', 1, y, 0, { h: 16 }); P('eau', 3, y, 0, { h: 16 }); }
      E('Le palier', 'Pose le sol de l’étage, au niveau de la dernière case d’eau.'); F('planche', 0, 8, 2, 4, 8, 3); 
    } },

  { id: 'lampadaire', nom: 'Lampadaire automatique', cat: 'Utile à la maison', niveau: 1, edition: 'Java et Bedrock', temps: 'court', essai: 'Touche le capteur pour faire tomber la nuit.',
    usage: 'S’allume tout seul le soir et s’éteint le matin. Éclaire un chemin et empêche les monstres d’apparaître autour.',
    comment: ['Le capteur en mode nuit envoie du courant quand le ciel s’assombrit. Il est posé sur la lampe, donc il l’alimente directement.'],
    conseils: ['Un lampadaire tous les 12 blocs environ éclaire bien un chemin.'],
    panne: ['Il s’allume le jour : appuie sur L2 en visant le capteur pour le passer en mode nuit (bleuté).', 'Il ne s’allume jamais : le capteur doit voir le ciel.'],
    roles: { capteur: 'Détecte la nuit et alimente la lampe.', lampe: 'Éclaire à 15, le maximum.', barriere: 'Le poteau. Purement décoratif.', brique: 'Le socle.' },
    plan: (P, F, E) => { E('Le poteau', 'Un socle, puis trois barrières.'); P('brique', 0, 0, 0); F('barriere', 0, 1, 0, 0, 3, 0); E('La lampe', 'Pose la lampe au sommet.'); P('lampe', 0, 4, 0); E('Le capteur', 'Pose le capteur sur la lampe, puis appuie sur L2 en le visant : il doit devenir bleuté.'); P('capteur', 0, 5, 0, { inv: 1 }); } },

  { id: 'four', nom: 'Four automatique', cat: 'Utile à la maison', niveau: 1, edition: 'Java et Bedrock', temps: 'court', essai: 'Touche un entonnoir pour voir où il pointe.',
    usage: 'Remplis deux coffres et pars. La viande, le sable ou le minerai cuisent sans toi, et le résultat t’attend dans un troisième coffre.',
    comment: ['Un four accepte les objets selon le côté : par le haut, c’est à cuire. Par le côté, c’est le combustible. Par le bas, on récupère le résultat.', 'Trois entonnoirs suffisent, un pour chaque côté. Aucune redstone.'],
    conseils: ['Un seau de lave cuit 100 objets, un charbon 8.', 'Le four garde l’expérience en réserve. Prends le dernier objet à la main dans le four pour tout récupérer d’un coup.', 'Pour aller plus vite, aligne plusieurs modules.'],
    panne: ['Rien ne sort : le bec de l’entonnoir du bas doit viser le coffre, pas le sol.', 'Le combustible part au mauvais endroit : cet entonnoir doit viser le côté du four, pas le dessus.'],
    roles: { four: 'Cuit un objet en 10 secondes.', entonnoir: 'Transporte les objets dans le sens de son bec.', coffre: 'En haut : à cuire. À droite : combustible. En bas : résultat.', brique: 'Le socle.' },
    plan: (P, F, E) => { E('La sortie', 'Pose le coffre du bas, puis vise-le en étant accroupi pour poser l’entonnoir à côté.'); F('brique', -1, 0, 0, 1, 0, 0); P('coffre', -1, 1, 0, { f: 's' }); P('entonnoir', 0, 1, 0, { f: 'w' }); E('Le four', 'Accroupi, pose le four sur l’entonnoir.'); P('four', 0, 2, 0, { f: 's' }); E('Le combustible', 'Accroupi, vise le côté droit du four et pose un entonnoir. Mets un coffre dessus.'); P('entonnoir', 1, 2, 0, { f: 'w' }); P('coffre', 1, 3, 0, { f: 's' }); E('Les objets à cuire', 'Un entonnoir sur le four, bec vers le bas, puis un coffre dessus.'); P('entonnoir', 0, 3, 0, { f: 'd' }); P('coffre', 0, 4, 0, { f: 's' }); } },

  { id: 'trieur', nom: 'Trieur d’objets', cat: 'Utile à la maison', niveau: 3, edition: 'Java et Bedrock', temps: 'moyen', essai: 'Touche un entonnoir-filtre (deuxième rangée) : un objet de plus arrive, la voie s’ouvre.',
    usage: 'Tu vides ton sac dans un coffre, et chaque objet va dans son tonneau. Chaque tranche d’un bloc de large trie un type d’objet.',
    comment: ['Les objets défilent dans la rangée d’entonnoirs du haut. En dessous, chaque entonnoir-filtre n’accepte qu’un objet, car ses autres cases sont bouchées.', 'Au repos, le filtre contient 22 objets : le comparateur envoie 1, trop faible pour aller au bout du fil. La torche reste allumée et bloque l’entonnoir de sortie.', 'Un objet de plus : le comparateur envoie 2, le signal atteint le répéteur, la torche s’éteint et l’objet descend dans le tonneau. Puis tout se referme.'],
    conseils: ['Remplissage du filtre : 18 objets à trier dans la 1re case, puis 1 bouche-trou dans chacune des 4 autres.', 'Bouche-trou : un objet que tu ne mettras jamais dans le trieur, par exemple un bâton renommé à l’enclume.', 'Il ne marche qu’avec des objets qui s’empilent par 64.', 'Le dernier tonneau reçoit tout ce qui n’est pas trié. Vide-le de temps en temps.'],
    panne: ['Le filtre se vide complètement : la torche ne bloque pas l’entonnoir de sortie, vérifie qu’elle est juste dessous.', 'Rien ne descend : il faut exactement deux poudres entre le comparateur et le répéteur, la deuxième un étage plus bas.', 'Le filtre pointe vers le bas : il doit pointer vers le comparateur.'],
    roles: { entonnoir: 'Rangée du haut : transport. Rangée du milieu : filtre. Rangée du bas : sortie, bloquée par la torche.', comparateur: 'Mesure le contenu du filtre.', poudre: 'Deux poudres exactement : c’est ce qui fait la différence entre 1 et 2.', repeteur: 'Relance le signal vers le bloc de la torche.', torche: 'Bloque l’entonnoir de sortie tant qu’elle est allumée.', tonneau: 'Un tonneau par objet. Les tonneaux ne fusionnent pas, contrairement aux coffres.', coffre: 'Verse tes objets ici.', pierre: 'Support du circuit, en blocs pleins.', brique: 'Le sol.' },
    plan: (P, F, E) => {
      const N = 3;
      E('Le sol', 'Une dalle de 4 × 5 blocs.'); F('brique', 0, 0, -1, N, 0, 3);
      E('Les tonneaux', 'Pose une rangée de support, puis un tonneau par objet à trier.'); F('brique', 0, 1, -1, N - 1, 1, -1); for (let x = 0; x < N; x++) P('tonneau', x, 2, -1, { f: 'n' });
      E('Les torches', 'Une rangée de pierres, et une torche accrochée devant chacune, côté tonneaux.'); F('pierre', 0, 1, 1, N - 1, 1, 1); for (let x = 0; x < N; x++) P('torche', x, 1, 0, { at: 's' });
      E('Les entonnoirs de sortie', 'Juste au-dessus des torches. Accroupi, vise le tonneau pour que le bec aille dedans.'); for (let x = 0; x < N; x++) P('entonnoir', x, 2, 0, { f: 'n' });
      E('Les répéteurs', 'Derrière les pierres, sortie vers les torches. Puis une rangée de pierres derrière eux.'); for (let x = 0; x < N; x++) P('repeteur', x, 1, 2, { f: 'n' }); F('pierre', 0, 1, 3, N - 1, 1, 3);
      E('L’étage du circuit', 'Deux rangées de pierres au-dessus, l’une sur les pierres des torches, l’autre sur les répéteurs.'); F('pierre', 0, 2, 1, N - 1, 2, 2);
      E('Les filtres et les comparateurs', 'Pose d’abord les comparateurs, sortie vers le sud. Puis les entonnoirs-filtres, en visant les comparateurs.'); for (let x = 0; x < N; x++) P('comparateur', x, 3, 1, { f: 's' }); for (let x = 0; x < N; x++) P('entonnoir', x, 3, 0, { f: 's', sig: 1, dit: 'Filtre au repos, 22 objets', cycle: [[1, 'Filtre au repos, 22 objets'], [2, 'Un objet de plus arrive']] });
      E('Le fil', 'Une poudre derrière chaque comparateur, puis une autre une marche plus bas.'); for (let x = 0; x < N; x++) { P('poudre', x, 3, 2); P('poudre', x, 2, 3); }
      E('Remplis les filtres', 'Mets 18 objets à trier dans la première case de chaque filtre, et 1 bouche-trou dans chacune des 4 autres. À faire avant de brancher l’arrivée.');
      E('L’arrivée', 'Une rangée d’entonnoirs qui se suivent vers l’est, un coffre au début et un tonneau au bout pour le reste.'); P('tonneau', N, 4, 0, { f: 'u' }); for (let x = 0; x < N; x++) P('entonnoir', x, 4, 0, { f: 'e' }); P('coffre', 0, 5, 0, { f: 's' });
    } },

  { id: 'ble', nom: 'Ferme à blé à récolte éclair', cat: 'Fermes et ressources', niveau: 2, edition: 'Java et Bedrock', temps: 'moyen', essai: 'Appuie sur le bouton : l’eau balaie le champ. Appuie encore pour la reprendre.',
    usage: 'Un bouton, et l’eau récolte 42 plants d’un coup. Le blé et les graines arrivent dans un coffre. Marche aussi pour les carottes, pommes de terre et betteraves.',
    comment: ['Trois distributeurs contiennent chacun un seau d’eau. La première impulsion verse l’eau : elle arrache les plants et pousse tout vers la tranchée.', 'La deuxième impulsion reprend l’eau dans les seaux. Il ne reste qu’à replanter.', 'La tranchée du bout est un petit courant permanent qui amène les objets jusqu’à l’entonnoir.'],
    conseils: ['Attends que le blé soit bien doré : récolté trop tôt, il ne donne qu’une graine.', 'La poudre d’os accélère la pousse.', 'Ne saute pas sur la terre labourée, elle redevient de la terre.', 'Pour ne plus replanter, fais travailler un villageois fermier dans un champ fermé : il récolte et replante seul.'],
    panne: ['L’eau ne repart pas : deux distributeurs sont trop proches et ont créé une source au milieu. Garde 2 blocs entre chacun.', 'L’eau n’atteint pas la tranchée : le champ ne doit pas dépasser 6 blocs de long.', 'Un distributeur ne réagit pas : la poudre doit être posée dessus, pas devant.'],
    roles: { distributeur: 'Contient un seau d’eau. Verse, puis reprend.', poudre: 'Alimente les trois distributeurs par le dessus.', bouton: 'Un appui pour verser, un autre pour reprendre.', dalle_eau: 'Garde la terre humide, même quand le champ est sec. L’eau passe par-dessus.', terre_labouree: 'Doit rester à 4 blocs maximum de l’eau.', eau: 'Courant permanent vers l’entonnoir.', entonnoir: 'Aspire les objets et les range dans le coffre.', verre: 'Bord du champ, et couvercle du coffre qui le laisse s’ouvrir.', pierre: 'Support de la poudre.', brique: 'Bordure.' },
    plan: (P, F, E) => {
      F('terre', -1, 0, -1, -1, 0, 7, SOL); F('terre', 0, -1, 6, 6, -1, 6, SOL); F('terre', 0, 0, 7, 8, 0, 7, SOL); F('terre', 8, 0, -1, 8, 0, 5, SOL); F('terre', 0, 0, -1, 7, 0, -1, SOL);
      E('Le coffre et l’entonnoir', 'Au bout de la future tranchée, creuse 2 blocs. Pose le coffre, puis l’entonnoir qui vise le coffre. Mets du verre au-dessus du coffre.'); P('coffre', 8, -1, 6, { f: 'e' }); P('entonnoir', 7, -1, 6, { f: 'e' }); P('verre', 8, 0, 6);
      E('La tranchée', 'Creuse une tranchée de 8 blocs, 1 de profondeur, qui finit au-dessus de l’entonnoir. Verse un seul seau d’eau à l’autre bout : elle coule jusqu’à l’entonnoir.'); P('eau', 0, 0, 6); for (let x = 1; x < 8; x++) P('courant', x, 0, 6, { h: 14 - x * 1.5 });
      E('L’arrosage', 'Dans la 5e colonne du champ (colonne 6 des plans), remplace la terre par 5 dalles posées en haut, et verse un seau d’eau dans chacune. Termine par une pierre, côté tranchée.'); for (let z = 0; z < 5; z++) P('dalle_eau', 4, 0, z); P('brique', 4, 0, 5);
      E('Le champ', 'Laboure les 7 autres colonnes, sur 6 blocs de long.'); for (let z = 0; z < 6; z++) for (let x = 0; x < 8; x++) if (x !== 4) P('terre_labouree', x, 0, z);
      E('Les distributeurs', 'Au bout opposé à la tranchée, aligne 3 distributeurs tournés vers le champ, séparés par 2 pierres. Mets un seau d’eau dans chacun.'); for (let x = -1; x <= 8; x++) [1, 4, 7].includes(x) ? P('distributeur', x, 1, -1, { f: 's', jet: 6, large: 1 }) : P('pierre', x, 1, -1);
      E('La commande', 'Pose de la poudre sur toute la rangée (accroupi pour la poser sur les distributeurs). Au bout, une pierre avec le bouton dessus.'); P('pierre', 8, 2, -1); for (let x = 1; x < 8; x++) P('poudre', x, 2, -1); P('bouton', 8, 3, -1);
      E('Les bords', 'Entoure le champ et la tranchée d’un muret d’un bloc pour garder l’eau.'); for (let z = 0; z < 7; z++) { P('verre', -1, 1, z, { mur: 1 }); P('verre', 8, 1, z, { mur: 1 }); } for (let x = -1; x <= 8; x++) P('verre', x, 1, 7, { mur: 1 });
      E('Les graines', 'Plante partout sur la terre labourée. Teste l’eau avant de planter !'); for (let z = 0; z < 6; z++) for (let x = 0; x < 8; x++) if (x !== 4) P('ble', x, 1, z);
    } },

  { id: 'canne', dos: 1, nom: 'Ferme à canne à sucre', cat: 'Fermes et ressources', niveau: 2, edition: 'Java et Bedrock', temps: 'moyen', essai: 'Touche un observateur : les pistons coupent les cannes.',
    usage: '100 % automatique. Du sucre, et surtout du papier à échanger avec les villageois. Le même montage marche pour le bambou.',
    comment: ['L’observateur regarde le 3e étage. Quand une canne y arrive, il envoie une impulsion.', 'La poudre derrière la transmet à tous les pistons en même temps. Ils coupent les cannes au 2e étage. Le pied reste et repousse.', 'Les morceaux tombent dans le courant d’eau, qui les amène au coffre. Cette eau sert aussi à faire vivre les cannes.'],
    conseils: ['Rallonge la ferme par modules de 8 : au-delà, l’eau ne coule plus et il faut un autre entonnoir.', 'Quelques morceaux restent sur la terre, c’est normal.', 'La ferme ne pousse que si tu restes dans les environs.'],
    panne: ['Les pistons ne bougent pas : l’observateur est à l’envers. Son visage regarde la canne, son point rouge touche la poudre.', 'Les cannes tombent dès la plantation : la terre doit toucher l’eau.'],
    roles: { observateur: 'Voit la canne arriver au 3e étage.', piston: 'Coupe la canne au 2e étage. Un piston normal suffit.', poudre: 'Prévient tous les pistons.', pierre: 'Transmet le courant de la poudre au piston.', canne: 'Plante seulement le pied. Pour le bambou, même principe.', eau: 'Fait vivre les cannes et transporte la récolte.', entonnoir: 'Aspire la récolte.', verre: 'Garde les morceaux au-dessus de l’eau.', terre: 'Terre, herbe ou sable.' },
    plan: (P, F, E) => {
      F('terre', -1, 0, -2, 8, 0, -2, SOL); F('terre', 0, -1, -1, 6, -1, -1, SOL); P('terre', -1, 0, -1, SOL); F('terre', -1, 0, 0, -1, 0, 2, SOL); F('terre', 0, 0, 1, 7, 0, 2, SOL);
      E('La collecte', 'Creuse 2 blocs au bout, pose le coffre puis l’entonnoir qui le vise. Couvre le coffre avec du verre.'); P('coffre', 8, -1, -1, { f: 'e' }); P('entonnoir', 7, -1, -1, { f: 'e' }); P('verre', 8, 0, -1);
      E('Le courant', 'Une tranchée de 8 blocs, avec un seul seau d’eau à l’opposé de l’entonnoir.'); P('eau', 0, 0, -1); for (let x = 1; x < 8; x++) P('courant', x, 0, -1, { h: 14 - x * 1.5 });
      E('La plantation', 'Une rangée de terre le long de l’eau, avec une canne sur chaque bloc.'); F('terre', 0, 0, 0, 7, 0, 0); F('canne', 0, 1, 0, 7, 1, 0);
      E('Le support', 'Derrière les cannes, une rangée de pierres. Derrière encore, un mur de pierres de 2 de haut.'); F('pierre', 0, 1, 1, 7, 1, 1); F('pierre', 0, 1, 2, 7, 2, 2);
      E('Les pistons', 'Sur la première rangée de pierres, tête vers les cannes.'); F('piston', 0, 2, 1, 7, 2, 1, { f: 'n' });
      E('Les observateurs', 'Un sur chaque piston, visage vers les cannes. Pour les poser dans ce sens, mets-toi derrière le mur et regarde vers les cannes : le point rouge doit être de ton côté.'); F('observateur', 0, 3, 1, 7, 3, 1, { f: 'n' });
      E('Le fil', 'Une ligne de poudre sur le mur, derrière les observateurs.'); F('poudre', 0, 3, 2, 7, 3, 2);
      E('La vitre', 'Un mur de verre de 3 de haut devant l’eau et sur les deux côtés.'); F('verre', -1, 1, -2, 8, 3, -2, { mur: 1 }); for (const x of [-1, 8]) F('verre', x, 1, -1, x, 3, 0, { mur: 1 });
      E('La pousse', 'Rien à faire : les cannes montent toutes seules. Voici à quoi ressemble la ferme juste avant une récolte.'); F('canne', 0, 2, 0, 7, 2, 0, { auto: 1 });
    } },

  { id: 'pasteques', dos: 1, nom: 'Ferme à pastèques et citrouilles', cat: 'Fermes et ressources', niveau: 2, edition: 'Java et Bedrock', temps: 'moyen', essai: 'Touche un observateur : les pistons écrasent les pastèques.',
    usage: 'Des pastèques ou des citrouilles sans jamais y toucher. Très rentable avec les villageois fermiers.',
    comment: ['Quand le fruit apparaît, la tige se penche vers lui : l’observateur posé dessus voit ce changement.', 'Il prévient tous les pistons. Un fruit poussé par un piston se casse et tombe en morceaux.', 'Le fruit pousse sur de la boue. Ce bloc est un peu plus bas qu’un bloc normal, donc l’entonnoir du dessous aspire les morceaux à travers.'],
    conseils: ['Éclaire la ferme avec quelques torches normales : les tiges ont besoin d’une lumière de 9 ou plus.', 'Boue : une fiole d’eau versée sur de la terre.', 'Les pistons donnent aussi des petits coups à vide pendant la croissance, c’est normal.'],
    panne: ['Pas de fruits : la tige doit avoir de la boue libre à côté, avec de l’air au-dessus.', 'Des morceaux restent sur la boue : l’entonnoir doit être juste dessous et ne pas être alimenté.'],
    roles: { observateur: 'Regarde la tige, vers le bas. Son signal sort par le haut.', piston: 'Casse le fruit.', boue: 'Le fruit pousse dessus, l’entonnoir ramasse au travers.', entonnoir: 'Se passent les morceaux jusqu’au coffre.', tige: 'Une graine de pastèque ou de citrouille.', eau: 'Garde la terre humide.', poudre: 'Relie les observateurs aux pistons.', pierre: 'Porte la poudre, et empêche les fruits de pousser sur les côtés.', verre: 'Garde les morceaux sur la boue.', terre_labouree: 'Pour planter les graines.' },
    plan: (P, F, E) => {
      F('terre', -1, 0, -2, 6, 0, -2, SOL); P('terre', -1, 0, -1, SOL); P('terre', 6, 0, -1, SOL); F('terre', 0, 0, 2, 5, 0, 2, SOL); F('terre', 0, -1, -1, 5, -1, 0, SOL); P('terre', -1, 0, 1, SOL);
      E('La collecte', 'Creuse une tranchée. Pose le coffre, puis 6 entonnoirs qui se suivent vers lui.'); P('coffre', 6, -1, 1, { f: 'e' }); for (let x = 5; x >= 0; x--) P('entonnoir', x, -1, 1, { f: 'e' });
      E('Boue et terre labourée', 'La boue sur les entonnoirs, la terre labourée juste devant. Une pierre à chaque bout de la terre labourée, et du verre au-dessus du coffre.'); F('boue', 0, 0, 1, 5, 0, 1); F('terre_labouree', 0, 0, 0, 5, 0, 0); P('pierre', -1, 0, 0); P('pierre', 6, 0, 0); P('verre', 6, 0, 1);
      E('L’eau', 'Une rangée de 6 sources d’eau devant la terre labourée.'); F('eau', 0, 0, -1, 5, 0, -1);
      E('Les graines', 'Une graine par bloc de terre labourée.'); F('tige', 0, 1, 0, 5, 1, 0);
      E('Les pistons', 'Derrière la boue, au même niveau que les fruits, tête vers la boue. Ajoute du verre aux deux bouts.'); F('piston', 0, 1, 2, 5, 1, 2, { f: 'n' }); P('verre', -1, 1, 1); P('verre', 6, 1, 1);
      E('Les observateurs', 'Au-dessus de chaque tige, visage vers le bas : regarde vers le bas pour les poser. Le point rouge est en haut.'); F('observateur', 0, 2, 0, 5, 2, 0, { f: 'd' });
      E('Le support du fil', 'Une rangée de pierres sur les pistons, et une seule pierre entre les deux rangées, au bout.'); F('pierre', 0, 2, 2, 5, 2, 2); P('pierre', 0, 2, 1);
      E('Le fil', 'De la poudre sur les observateurs, sur la pierre de liaison et sur les pistons : la ligne forme un U.'); F('poudre', 0, 3, 0, 5, 3, 0); P('poudre', 0, 3, 1); F('poudre', 0, 3, 2, 5, 3, 2);
      E('Les fruits', 'Ils arrivent tout seuls. Voici la ferme juste avant une récolte.'); F('pasteque', 0, 1, 1, 5, 1, 1);
    } },

  { id: 'xp-generateur', nom: 'Ferme à XP avec un générateur', cat: 'Fermes à XP', niveau: 2, edition: 'Java et Bedrock', temps: 'long', essai: 'Touche « Voir dedans » pour enlever les murs.',
    usage: 'La plus simple des fermes à expérience. Si tu trouves un donjon avec un générateur de zombies ou de squelettes, les monstres viennent à toi et tu les frappes sans risque.',
    comment: ['Le générateur crée des monstres quand tu es à moins de 16 blocs, dans une zone de 9 × 9 et 3 de haut, s’il fait assez sombre.', 'L’eau part du fond et pousse tout vers la tranchée. Un deuxième courant amène les monstres dans un coin.', 'La dalle haute ne laisse qu’un demi-bloc d’ouverture : tu touches leurs pieds, ils ne peuvent pas sortir. Les objets tombent dans l’entonnoir.'],
    conseils: ['Pose des torches sur et autour du générateur pendant les travaux : il s’arrête. Enlève-les à la fin.', 'Une épée avec Butin III donne plus d’objets, Affilage tue plus vite.', 'Attends d’avoir une dizaine de monstres avant de frapper.', 'Ne casse jamais le générateur, il ne se récupère pas.'],
    panne: ['Aucun monstre : il reste une torche, ou tu es à plus de 16 blocs.', 'Avec un générateur d’araignées, ce plan marche mal : elles grimpent aux murs.', 'Les monstres restent coincés : l’eau doit s’arrêter juste au bord de la tranchée.'],
    roles: { generateur: 'Déjà présent dans le donjon. Ne le casse pas.', cobble: 'Murs, sol et plafond, sans aucun trou.', eau: 'Une rangée de 9 sources au fond, et une source dans la tranchée.', dalle: 'Laisse un demi-bloc pour frapper, trop petit pour qu’ils passent.', entonnoir: 'Ramasse les objets sous les monstres.', coffre: 'Reçoit os, flèches, chair putréfiée…' },
    plan: (P, F, E) => {
      E('Sécurise le générateur', 'Couvre-le de torches, puis agrandis la salle : 9 × 9 au sol, avec le générateur au centre. Il doit y avoir 2 blocs de vide sous lui et 2 au-dessus.'); P('generateur', 4, 3, 4);
      E('Le sol', 'Un sol plein de 9 × 8, et une rangée creusée d’un bloc de plus sur le dernier côté.'); F('cobble', 0, 0, 0, 8, 0, 7); F('cobble', 0, -1, 8, 7, -1, 8);
      E('Le coin de combat', 'Au bout de la rangée creusée, pose le coffre dehors, puis l’entonnoir qui le vise.'); P('coffre', 9, -1, 8, { f: 'e' }); P('entonnoir', 8, -1, 8, { f: 'e' });
      E('Les murs', 'Monte les murs jusqu’au plafond. Au-dessus du coffre, laisse le trou du bas ouvert.'); F('cobble', -1, 0, -1, 9, 5, -1, { mur: 1 }); F('cobble', -1, 0, 0, -1, 5, 9, { mur: 1 }); F('cobble', 0, 0, 9, 9, 5, 9, { mur: 1 }); F('cobble', 9, 0, 0, 9, 5, 7, { mur: 1 }); F('cobble', 9, 1, 8, 9, 5, 8, { mur: 1 });
      E('La fente', 'Dans le trou, pose une dalle en position haute : il reste un demi-bloc en dessous.'); P('dalle', 9, 0, 8, { haute: 1 });
      E('L’eau de la salle', 'Verse 9 seaux le long du mur du fond. L’eau s’arrête toute seule au bord de la tranchée.'); F('eau', 0, 1, 0, 8, 1, 0); for (let z = 1; z < 8; z++) F('courant', 0, 1, z, 8, 1, z, { h: 14 - z * 1.7 });
      E('L’eau de la tranchée', 'Un seul seau, à l’opposé du coin de combat.'); P('eau', 0, 0, 8); for (let x = 1; x < 8; x++) P('courant', x, 0, 8, { h: 14 - x * 1.7 });
      E('Le plafond', 'Ferme le dessus, enlève toutes les torches et sors.'); F('cobble', -1, 6, -1, 9, 6, 9, { mur: 1 });
    } },

  { id: 'tour-xp', nom: 'Tour à monstres', cat: 'Fermes à XP', niveau: 3, edition: 'Java et Bedrock', temps: 'long', cout: 'Environ 18 piles de blocs', essai: 'Touche « Voir dedans », puis descends les étages avec le curseur.',
    usage: 'Se construit n’importe où, sans générateur. Zombies, squelettes et creepers tombent de haut et arrivent presque morts : un coup suffit. XP, poudre à canon, os et flèches.',
    comment: ['Tout en haut, quatre plateformes dans le noir complet font apparaître les monstres. Ils se promènent et tombent dans les rigoles.', 'L’eau les pousse vers le trou central. Ils tombent de 21,5 blocs, ce qui leur laisse un demi-cœur. Au-delà, ils mourraient en tombant et tu n’aurais pas d’XP.', 'En bas, ils se posent sur des dalles. Les entonnoirs dessous ramassent les objets.'],
    conseils: ['Reste en bas : sur PS4, les monstres apparaissent en général entre 24 et 44 blocs de toi, et tu es juste à la bonne distance.', 'Construis au-dessus de l’océan ou éclaire les grottes et la surface autour, sinon les monstres apparaissent ailleurs.', 'Il faut être en difficulté Facile ou plus.', 'Fais le toit et les plateformes en blocs entiers. Sur PS4, les dalles laissent passer la lumière, et rien n’apparaît sur une dalle basse.', 'Le rendement est modeste : attends quelques minutes, puis frappe le groupe.'],
    panne: ['L2 ouvre l’entonnoir au lieu de poser la dalle : tu n’es pas accroupi. Pose-toi au sol et appuie sur Rond.', 'Rien n’arrive dans les coffres : un bec est mal tourné. Casse l’entonnoir et repose-le en visant le suivant.', 'Aucun monstre : il reste de la lumière sur les plateformes. Il faut le noir total : cherche une torche oubliée, un trou, ou des dalles dans le toit ou les murs.', 'Ils arrivent morts : la chute est trop longue. Compte 22 blocs entre l’eau du haut et les dalles.', 'L’eau coule dans le trou : une rigole doit faire exactement 8 blocs.'],
    roles: { cobble: 'Plateformes, rigoles, conduit, murs et toit. Tout bloc plein convient.', eau: 'Deux sources au bout de chaque rigole.', dalle: 'En bas : amortit d’un demi-bloc et laisse passer les objets. Jamais dans le toit.', lanterne: 'Sur le toit seulement, jamais dedans.', entonnoir: 'Ramasse les objets et les passe au coffre.', coffre: 'Deux coffres côte à côte forment un grand coffre.' },
    plan: (P, F, E) => {
      const H = 22;
      E('La collecte', 'Au niveau du sol, pose deux coffres côte à côte, puis 4 entonnoirs qui se passent les objets jusqu’à eux. Accroupi (Rond), vise le côté du coffre, puis le côté de l’entonnoir précédent, et appuie sur L2. Creuse un bloc devant les coffres : tu te tiendras là.'); P('coffre', 0, 0, 1, { f: 's' }); P('coffre', -1, 0, 1, { f: 's' }); P('entonnoir', 0, 0, 0, { f: 's' }); P('entonnoir', -1, 0, 0, { f: 'e' }); P('entonnoir', 0, 0, -1, { f: 's' }); P('entonnoir', -1, 0, -1, { f: 'e' });
      E('L’arrivée', 'Une dalle basse sur chaque entonnoir : accroupi (Rond), vise le dessus de l’entonnoir et appuie sur L2. Jette un objet sur la dalle la plus éloignée : il doit arriver dans un coffre.'); F('dalle', -1, 1, -1, 0, 1, 0);
      E('Le conduit', 'Monte un conduit de 2 × 2 à l’intérieur, sur 21 blocs. Laisse ouverts les deux blocs juste au-dessus des coffres : c’est la fente pour frapper.');
      for (let y = 1; y < H; y++) { for (let x = -2; x <= 1; x++) { P('cobble', x, y, -2); if (y > 1 || x === -2 || x === 1) P('cobble', x, y, 1); } for (const z of [-1, 0]) { P('cobble', -2, y, z); P('cobble', 1, y, z); } }
      E('Le fond des rigoles', 'Au sommet du conduit, pars dans les quatre directions : 2 blocs de large, 8 de long.'); F('cobble', -9, H, -1, -2, H, 0); F('cobble', 1, H, -1, 8, H, 0); F('cobble', -1, H, -9, 0, H, -2); F('cobble', -1, H, 1, 0, H, 8);
      E('Les plateformes', 'Un étage plus haut, remplis les quatre coins avec des carrés de 8 × 8.'); for (const [x, z] of [[-9, -9], [1, -9], [-9, 1], [1, 1]]) F('cobble', x, H + 1, z, x + 7, H + 1, z + 7);
      E('Les murs', 'Ferme le bout des rigoles, puis monte 2 blocs de mur tout autour.'); for (const a of [-1, 0]) { P('cobble', -10, H + 1, a, { mur: 1 }); P('cobble', 9, H + 1, a, { mur: 1 }); P('cobble', a, H + 1, -10, { mur: 1 }); P('cobble', a, H + 1, 9, { mur: 1 }); } for (const y of [H + 2, H + 3]) { F('cobble', -10, y, -10, 9, y, -10, { mur: 1 }); F('cobble', -10, y, 9, 9, y, 9, { mur: 1 }); F('cobble', -10, y, -9, -10, y, 8, { mur: 1 }); F('cobble', 9, y, -9, 9, y, 8, { mur: 1 }); }
      E('L’eau', 'Deux seaux au bout de chaque rigole, contre le mur. L’eau coule sur 8 blocs et s’arrête au bord du trou.'); for (const a of [-1, 0]) { P('eau', -9, H + 1, a); P('eau', 8, H + 1, a); P('eau', a, H + 1, -9); P('eau', a, H + 1, 8); for (let i = 1; i < 8; i++) { const h = { h: 14 - i * 1.6 }; P('courant', -9 + i, H + 1, a, h); P('courant', 8 - i, H + 1, a, h); P('courant', a, H + 1, -9 + i, h); P('courant', a, H + 1, 8 - i, h); } }
      E('Le toit', 'Couvre tout avec des blocs entiers, jusque sur les murs et dans les coins. Pas de dalles : sur PS4, elles laissent passer la lumière.'); F('cobble', -10, H + 4, -10, 9, H + 4, 9, { mur: 1 });
      E('La lumière du dessus', 'Quatre lanternes ou torches sur le toit, pour que rien n’apparaisse dessus. Ensuite, enlève toutes les torches à l’intérieur, descends et attends.'); for (const x of [-5, 4]) for (const z of [-5, 4]) P('lanterne', x, H + 5, z, { mur: 1 });
    } },

  { id: 'gare', nom: 'Ligne de wagonnet', cat: 'Machines qui avancent', niveau: 1, edition: 'Java et Bedrock', temps: 'court', essai: 'Appuie sur le bouton de gauche, puis sur celui de droite pour le retour.',
    usage: 'Un aller-retour à 8 blocs par seconde entre deux endroits. Un bouton dans chaque gare pour partir, arrêt automatique à l’arrivée.',
    comment: ['Dans la gare, le rail de propulsion est éteint : il retient le wagonnet. Le bouton l’allume pendant 1 seconde.', 'Comme il y a un bloc plein derrière, le wagonnet part dans l’autre sens.', 'Au milieu, un rail de propulsion posé sur un bloc de redstone reste toujours allumé et relance la vitesse. À l’arrivée, l’autre rail éteint freine.'],
    conseils: ['Vous êtes deux ? Prenez plutôt la <a href="#/construction/gare-deux">gare à deux joueurs</a> : chacun a son wagonnet, personne n’attend.', 'Pour une ligne plus longue, répète le relais du milieu : tous les 30 blocs environ si tu es dedans, tous les 8 pour un wagonnet vide.', 'En montée, mets un relais tous les 2 à 4 blocs.', 'Éclaire la voie : un monstre sur les rails arrête tout.'],
    panne: ['Le wagonnet ne part pas : il doit être posé sur le rail de propulsion, collé au bloc du bout.', 'Il s’arrête au milieu : le relais n’est pas allumé, vérifie le bloc de redstone dessous.'],
    roles: { rail_prop: 'Éteint, il freine. Allumé, il lance.', rail: 'La voie. Seuls ces rails font des virages.', bouton: 'Donne le départ.', bloc_redstone: 'Garde le relais toujours allumé.', brique: 'Le socle, et les butoirs aux deux bouts.' },
    plan: (P, F, E) => {
      E('Le socle', 'Une ligne de 20 blocs. Remplace celui du milieu par un bloc de redstone.'); for (let x = 0; x < 20; x++) x === 10 ? P('bloc_redstone', x, 0, 0) : P('brique', x, 0, 0);
      E('Les butoirs', 'Un bloc plein à chaque bout, avec un bouton dessus.'); P('brique', 0, 1, 0); P('brique', 19, 1, 0); P('bouton', 0, 2, 0); P('bouton', 19, 2, 0);
      E('Les rails de propulsion', 'Un contre chaque butoir, et un sur le bloc de redstone.'); P('rail_prop', 1, 1, 0, { f: 'e', wagon: 1 }); P('rail_prop', 18, 1, 0, { f: 'e' }); P('rail_prop', 10, 1, 0, { f: 'e' });
      E('Les rails', 'Complète avec des rails normaux, puis pose le wagonnet dans la gare de gauche.'); for (let x = 2; x < 18; x++) if (x !== 10) P('rail', x, 1, 0, { f: 'e' });
    } },
  { id: 'gare-deux', nom: 'Gare à deux joueurs', cat: 'Machines qui avancent', niveau: 2, edition: 'Java et Bedrock', temps: 'court', essai: 'Touche le bouton sur le bloc : un wagonnet sort. Touche celui au sol : il part. Recommence pour le 2e joueur, puis touche les wagonnets arrivés pour les ranger.',
    usage: 'Des wagonnets en réserve à chaque bout. Chacun sort le sien et vous partez l’un derrière l’autre, sans attendre le retour du premier.',
    comment: ['Un distributeur plein de wagonnets en pose un sur le rail devant lui à chaque appui. Ce rail de propulsion est éteint : le wagonnet t’attend.', 'Monte dedans, puis appuie sur le bouton au sol. Le rail s’allume et te pousse, car le distributeur sert de butoir.', 'Le 2e joueur fait pareil 3 ou 4 secondes après, quand le bouton est remonté.', 'À l’arrivée, descends, casse ton wagonnet et range-le dans le coffre. L’entonnoir recharge le distributeur pour le retour.', 'Pourquoi pas des wagonnets qui tournent en boucle ? Un joueur ne monte jamais tout seul dans un wagonnet qui passe, il faut cliquer dessus en pleine vitesse. Et les vides ralentissent, embarquent des animaux et se figent loin des joueurs.'],
    conseils: ['Une seule voie suffit si vous voyagez ensemble. Si vous risquez de vous croiser, construis une 2e ligne à côté : une pour l’aller, une pour le retour.', 'Range 4 à 6 wagonnets par gare. Un distributeur en contient 9, le coffre garde le reste.', 'Répète le relais du milieu tous les 30 blocs environ à plat, tous les 2 à 4 blocs en montée.', 'Sans mécanisme : gardez chacun un wagonnet dans l’inventaire, posez-le sur le rail et reprenez-le à l’arrivée.'],
    panne: ['Le wagonnet part sans toi : le bouton du haut doit être sur le bloc, pas sur le distributeur. Et attends que le bouton au sol soit remonté.', 'Le wagonnet sort en objet : le distributeur ne regarde pas le rail, ou c’est un dropper.', 'Le 2e se cogne au premier à l’arrivée : le premier doit casser son wagonnet dès qu’il descend.', 'Le distributeur ne se recharge pas : le bec de l’entonnoir doit être tourné vers lui.'],
    roles: { distributeur: 'Contient les wagonnets et sert de butoir.', rail_prop: 'Éteint, il retient le wagonnet. Allumé, il le lance.', rail: 'La voie.', bouton: 'En haut : sort un wagonnet. Au sol : donne le départ.', entonnoir: 'Recharge le distributeur.', coffre: 'La réserve. Range ton wagonnet ici en arrivant.', bloc_redstone: 'Garde le relais toujours allumé.', pierre: 'Transmet le bouton au distributeur, sans allumer le rail.', brique: 'Le socle.' },
    plan: (P, F, E) => {
      E('Le socle', 'Une ligne de 25 blocs, avec un bloc de redstone au milieu. Ajoute un bloc à côté du 3e et du 23e, pour les boutons de départ.'); for (let x = 0; x < 25; x++) P(x === 12 ? 'bloc_redstone' : 'brique', x, 0, 0); P('brique', 2, 0, 1); P('brique', 22, 0, 1);
      E('Les distributeurs', 'Un à chaque bout, sur le 2e bloc, bouche vers la voie. Mets 4 wagonnets dans chacun. Prends bien un distributeur, pas un dropper.'); P('distributeur', 1, 1, 0, { f: 'e', reserve: 4 }); P('distributeur', 23, 1, 0, { f: 'w', reserve: 4 });
      E('La recharge', 'Derrière chaque distributeur, un entonnoir dont le bec va vers lui, et un coffre au-dessus.'); P('entonnoir', 0, 1, 0, { f: 'e' }); P('entonnoir', 24, 1, 0, { f: 'w' }); P('coffre', 0, 2, 0, { f: 's' }); P('coffre', 24, 2, 0, { f: 's' });
      E('Les boutons de sortie', 'Une pierre sur chaque distributeur, et le bouton sur le dessus de la pierre.'); for (const x of [1, 23]) { P('pierre', x, 2, 0); P('bouton', x, 3, 0); }
      E('Les rails de propulsion', 'Un contre chaque distributeur, et un sur le bloc de redstone.'); for (const x of [2, 12, 22]) P('rail_prop', x, 1, 0, { f: 'e' });
      E('Les boutons de départ', 'Au sol, juste à côté du rail de propulsion de chaque gare.'); P('bouton', 2, 1, 1); P('bouton', 22, 1, 1);
      E('Les rails', 'Complète la voie avec des rails normaux.'); for (let x = 3; x < 22; x++) if (x !== 12) P('rail', x, 1, 0, { f: 'e' });
    } },

  { id: 'machine-volante', nom: 'Machine volante', cat: 'Machines qui avancent', niveau: 3, edition: 'Java et Bedrock', essai: 'Touche l’observateur de gauche : elle démarre et avance jusqu’à l’obsidienne.',
    usage: 'Huit blocs qui avancent tout seuls dans les airs. Sert à traverser le vide, à récolter un grand champ ou juste à s’amuser.',
    comment: ['La machine a deux moitiés. L’observateur arrière active le piston normal, qui pousse la moitié avant d’un bloc.', 'Poussé, l’observateur avant s’active à son tour. Son piston collant attrape la moitié arrière et la ramène vers l’avant.', 'La moitié arrière a bougé, donc son observateur se déclenche, et ça recommence.'],
    conseils: ['Pour la lancer : pose puis casse un bloc devant le visage de l’observateur arrière.', 'Pour l’arrêter : un bloc d’obsidienne sur son chemin.', 'Elle n’avance que dans un sens. Pour revenir, construis-en une deuxième, tournée de l’autre côté.', 'Ne construis rien contre le slime, il l’emporterait. Au-delà de 12 blocs poussés, elle se bloque.', 'Avec du miel à la place du slime, tu ne rebondis pas quand tu montes dessus.'],
    panne: ['Elle part pendant la construction : termine par les observateurs.', 'Elle s’arrête après un pas : tu as inversé le piston normal et le piston collant.', 'Elle emporte l’échafaudage : enlève tous les blocs qui touchent le slime.'],
    roles: { observateur: 'Le moteur : chaque déplacement déclenche une impulsion.', slime: 'Colle les deux moitiés.', piston: 'Pousse la moitié avant. Surtout pas collant.', piston_collant: 'Tire la moitié arrière.', obsidienne: 'Le mur d’arrêt : aucun piston ne la pousse.' },
    plan: (P, F, E) => {
      E('Les slimes', 'Monte sur un échafaudage : la machine doit avoir du vide autour. Pose deux paires de slime en diagonale.'); F('slime', 0, 0, 1, 1, 0, 1); F('slime', 2, 0, 0, 3, 0, 0);
      E('Les pistons', 'Un piston normal derrière la paire du fond, tête vers elle. Un piston collant devant l’autre paire, tête vers elle.'); P('piston', 1, 0, 0, { f: 'e' }); P('piston_collant', 2, 0, 1, { f: 'w' });
      E('Le mur d’arrêt', 'Avant de finir, pose de l’obsidienne là où la machine doit s’arrêter. Sans elle, elle ne s’arrête jamais.'); F('obsidienne', 11, 0, 0, 11, 0, 1, { horsTaille: 1 });
      E('Les observateurs', 'Un dans chaque coin vide, visage vers l’extérieur, point rouge contre le piston. Enlève l’échafaudage qui touche la machine.'); P('observateur', 0, 0, 0, { f: 'w' }); P('observateur', 3, 0, 1, { f: 'e' });
    } },
];
if (typeof module !== 'undefined') module.exports = { plan, ELEMENTS, CIRCUITS, CONSTRUCTIONS };
