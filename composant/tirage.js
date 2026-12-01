// Tire un personnage au hasard dans la liste.
// Math.random() donne un nombre entre 0 (inclus) et 1 (exclu).
// En le multipliant par la longueur puis en arrondissant vers le bas,
// on obtient un index valide entre 0 et personnages.length - 1.
export function tirerPersonnage(personnages) {
  return personnages[Math.floor(Math.random() * personnages.length)];
}

// Ouvre un booster : crée un tableau de 5 cases et remplit
// chacune avec un tirage indépendant.
// On ne retire jamais un personnage déjà tiré, donc les doublons sont possibles.
export function ouvrirBooster(personnages) {
  return Array.from({ length: 5 }, () => tirerPersonnage(personnages));
}