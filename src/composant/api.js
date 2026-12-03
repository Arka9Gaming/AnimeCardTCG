// Version du collègue (avec rang et rarete), déplacée ici car c'est
// ce fichier que le Context importe.
// Chemin : depuis src/composant/ on remonte d'un dossier pour aller dans src/utils/
import { getRarete } from "../utils/rarete";

const API = "https://graphql.anilist.co";

const NB_PAGES = 3;

function requete(page) {
  return `{
    Page(page: ${page}, perPage: 50) {
      characters(sort: FAVOURITES_DESC) {
        id
        name { full }
        image { large }
        favourites
      }
    }
  }`;
}

// -------------------------------------------------------------
// chargerPersonnages()
// Télécharge les NB_PAGES pages et renvoie un seul tableau de
// personnages au format de l'application :
//   { id, nom, image, favoris, rang, rarete }
// Elle est "export" pour être importée depuis le Context.
// Elle est "async" car fetch prend du temps : l'appelant récupère
// le résultat avec .then(...) ou await.
// -------------------------------------------------------------
export async function chargerPersonnages() {
  let toutes = []; // accumule les personnages de toutes les pages
  let card_before = 0; // nombre de personnages des pages précédentes (0, 50, 100)

  for (let page = 1; page <= NB_PAGES; page++) {
    // Envoi de la requête GraphQL pour la page courante
    const reponse = await fetch(API, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ query: requete(page) }),
    });

    // Conversion de la réponse en objet JavaScript
    const data = await reponse.json();

    // On transforme chaque personnage brut de l'API en objet simple.
    // rang = position dans le classement (1 = le plus populaire),
    // rarete = calculée à partir du rang par getRarete.
    const liste = data.data.Page.characters.map((perso, i) => ({
      id: perso.id,
      nom: perso.name.full,
      image: perso.image.large,
      favoris: perso.favourites,
      rang: i + 1 + card_before,
      rarete: getRarete(i + 1 + card_before),
    }));

    card_before += 50;
    // On ajoute les personnages de cette page à la liste totale
    toutes = [...toutes, ...liste];
  }

  // On renvoie la liste complète : c'est l'écran appelant qui
  // décide quoi en faire (l'afficher, tirer un booster, etc.)
  return toutes;
}
