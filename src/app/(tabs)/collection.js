import { router } from "expo-router";
import { useEffect, useState } from "react";
import { ActivityIndicator, FlatList, Pressable, StyleSheet, Text, View } from "react-native";
import Carte from "../../components/Carte";
import { getRarete, RARETES } from "../../utils/rarete";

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
  let card_before = 0;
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
    const liste = data.data.Page.characters.map((perso, i) => ({
      id: perso.id,
      nom: perso.name.full,
      image: perso.image.large,
      favoris: perso.favourites,
      rang: i+1+card_before,
      rarete : getRarete(i+1+card_before)
    }));

    card_before += 50
    // On ajoute les personnages de cette page à la liste totale
    toutes = [...toutes, ...liste];
  }
  // On renvoie la liste complète : c'est l'écran appelant qui
  // décide quoi en faire (l'afficher, tirer un booster, etc.)
  
  return toutes;
}

// -------------------------------------------------------------
// Composant de l'écran Album
// -------------------------------------------------------------
export default function Album() {
  const [cartes, setCartes] = useState(null);
  // useEffect avec [] : s'exécute une seule fois, au premier
  // affichage de l'écran. On lance le chargement et on range
  // le résultat dans l'état "cartes", ce qui réaffiche l'écran.
  useEffect(() => {
    chargerPersonnages().then(setCartes);
  }, []);

 
 
  const [rarete, setRarete] = useState("TOUTES");
  // Tant que les données ne sont pas arrivées : roue de chargement
  if (cartes === null) {
    return <ActivityIndicator size="large" style={{ flex: 1 }} />;
  }

  const RARETE = ["TOUTES", "COMMUNE", "RARE", "LEGENDAIRE", "MYTHIQUE", "IMPOSSIBLE"];

  const visibles = (rarete === "TOUTES") ? cartes : cartes.filter((c) => c.rarete === rarete);

  return (
    <FlatList
      data={visibles}
      keyExtractor={(item) => String(item.id)}
      numColumns={3}
      columnWrapperStyle={{ gap: 10 }}
      contentContainerStyle={{ padding: 10, gap: 10 }}
      ListHeaderComponent={
        <View style={styles.filtres}>
          {RARETE.map((r) => {
            // Couleur du bouton : celle de la rareté (violet foncé pour "TOUTES", noir pour "IMPOSSIBLE")
            const couleur =
              r === "TOUTES" ? "#2C1A3D" : r === "IMPOSSIBLE" ? "#000000" : RARETES[r.toLowerCase()].bordure;
            const actif = rarete === r;
            return (
              <Pressable
                key={r}
                onPress={() => setRarete(r)}
                style={[styles.bouton, { borderColor: couleur }, actif && { backgroundColor: couleur }]}
              >
                <Text style={[styles.texteBouton, { color: actif ? "#FFFFFF" : couleur }]}>{r}</Text>
              </Pressable>
            );
          })}
        </View>
       }
      renderItem={({ item }) => (
        <Pressable style={styles.carte} onPress={() => router.push(`/carte/${item.id}`)}>
          <Carte image={item.image} rarete={item.rarete} />
        </Pressable>
      )}
    />
  );
}

const styles = StyleSheet.create({
  carte: { flex: 1 },
  // La rangée de boutons : ils passent à la ligne s'il n'y a plus de place
  filtres: { flexDirection: "row", flexWrap: "wrap", justifyContent: "center", gap: 6, marginBottom: 6 },
  bouton: { borderWidth: 1.5, borderRadius: 20, paddingVertical: 6, paddingHorizontal: 12, backgroundColor: "#FFFFFF" },
  texteBouton: { fontSize: 11, fontWeight: "bold", letterSpacing: 0.5 },
});
