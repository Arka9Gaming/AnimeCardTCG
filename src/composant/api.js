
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
//   { id, nom, image, favoris }
// Elle est "export" pour être importée depuis ouverture.js.
// Elle est "async" car fetch prend du temps : l'appelant récupère
// le résultat avec .then(...) ou await.
// -------------------------------------------------------------
export async function chargerPersonnages() {
  let toutes = []; // accumule les personnages de toutes les pages

  for (let page = 1; page <= NB_PAGES; page++) {
    // Envoi de la requête GraphQL pour la page courante
    const reponse = await fetch(API, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ query: requete(page) }),
    });

    // Conversion de la réponse en objet JavaScript
    const data = await reponse.json();

    // On transforme chaque personnage brut de l'API en objet simple,
    // avec des noms de champs en français utilisés dans toute l'app
    const liste = data.data.Page.characters.map((perso) => ({
      id: perso.id,
      nom: perso.name.full,
      image: perso.image.large,
      favoris: perso.favourites,
    }));

    // On ajoute les personnages de cette page à la liste totale
    toutes = [...toutes, ...liste];
  }

  // On renvoie la liste complète : c'est l'écran appelant qui
  // décide quoi en faire (l'afficher, tirer un booster, etc.)
  return toutes;
}