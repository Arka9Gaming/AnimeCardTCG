// Tire un personnage au hasard dans la liste.
// Math.random() donne un nombre entre 0 (inclus) et 1 (exclu).
// En le multipliant par la longueur puis en arrondissant vers le bas,
// on obtient un index valide entre 0 et personnages.length - 1.
export function tirerPersonnage(personnages) {
  const rarete = tirerRarete();

  // on compare en MAJUSCULES des deux côtés,
  // donc "rare", "Rare" ou "RARE" marchent tous.
  let candidats = personnages.filter((p) => String(p.rarete).toUpperCase() === rarete);

  // si personne n'a cette rareté, on tire dans la liste complète
  // au lieu de renvoyer undefined (sinon l'app plante).
  if (candidats.length === 0) {
    candidats = personnages;
  }

  return candidats[Math.floor(Math.random() * candidats.length)];
}

// Ouvre un booster : crée un tableau de 5 cases et remplit
// chacune avec un tirage indépendant.
// On ne supprime jamais un personnage déjà tiré, donc les doublons sont possibles.
export function ouvrirBooster(personnages) {
  return Array.from({ length: 5 }, () => tirerPersonnage(personnages));
}

export function tirerRarete() {
  const nombre = Math.random() * 100; // Math.random() donne un nombre entre 0 et 1, on le multiplie par 100 pour avoir un pourcentage.
  if (nombre < 1.5) return "IMPOSSIBLE";
  if (nombre < 5.5) return "MYTHIQUE";
  if (nombre < 14.5) return "LEGENDAIRE";
  if (nombre < 44.5) return "RARE";
  return "COMMUNE";
}