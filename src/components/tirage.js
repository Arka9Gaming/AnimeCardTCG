import { RARETES } from "../utils/rarete";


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
const RARETE = ["commune", "rare", "legendaire", "mythique", "impossible"];
// Ouvre un booster : crée un tableau de 5 cases et remplit
// chacune avec un tirage indépendant.
// On ne supprime jamais un personnage déjà tiré, donc les doublons sont possibles.
export function ouvrirBooster(personnages) {
  return Array.from({ length: 5 }, () => tirerPersonnage(personnages));
}
export function tirerRarete() {
  let chance_prec=0;
  const nombre = Math.random() * 100; // Math.random() donne un nombre entre 0 et 1, on le multiplie par 100 pour avoir un pourcentage.
  if (nombre < RARETES[RARETE[4]].chance) return "IMPOSSIBLE";
  chance_prec += RARETES[RARETE[4]].chance;

  if (nombre < RARETES[RARETE[3]].chance+chance_prec) return "MYTHIQUE";
  chance_prec += RARETES[RARETE[3]].chance;

  if (nombre < RARETES[RARETE[2]].chance+chance_prec) return "LEGENDAIRE";
  chance_prec += RARETES[RARETE[2]].chance;

  if (nombre < RARETES[RARETE[1]].chance+chance_prec) return "RARE";
  chance_prec += RARETES[RARETE[1]].chance;
  return "COMMUNE";
  
  
}