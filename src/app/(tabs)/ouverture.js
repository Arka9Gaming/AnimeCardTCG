import { LinearGradient } from "expo-linear-gradient";
import { useContext, useState } from "react";
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from "react-native";
import Carte from "../../components/Carte";
import { ouvrirBooster } from "../../components/tirage";
import { CollectionContext } from "../../context/CollectionContext";

// Nombre total de personnages à collectionner (3 pages x 50)
const TOTAL_ALBUM = 150;

export default function Ouvrir() {

  // cartes = les 5 cartes du booster en cours.
  // Tableau vide = aucun booster ouvert => on affiche l'état 1.
  const [cartes, setCartes] = useState([]);

  // retournees[i] vaut true si la carte numéro i est face visible.
  const [retournees, setRetournees] = useState([]);

  // useContext ouvre la boîte partagée et renvoie l'objet "value" du Provider.
  // On récupère seulement ce dont l'écran Ouvrir a besoin.
  // personnages et album se lisent comme avant, ajouterCartes remplace setAlbum.
  const { personnages, album, ajouterCartes } = useContext(CollectionContext);

  // Tant que l'API n'a pas répondu : roue de chargement,
  // pour ne jamais tirer dans une liste vide.
  if (personnages === null) {
    return <ActivityIndicator size="large" style={{ flex: 1 }} />;
  }

  // Appui sur "Touche pour ouvrir" : on tire 5 cartes,
  // toutes face cachée, et on les ajoute à l'album.
  function ouvrir() {
    const nouvelles = ouvrirBooster(personnages);
    setCartes(nouvelles);
    setRetournees([false, false, false, false, false]);

    ajouterCartes(nouvelles);
  }

  // Appui sur une carte : on passe seulement la case i à true.
  // map() crée un nouveau tableau, ce qui fait réafficher l'écran.
  function retourner(i) {
    setRetournees((ancien) => ancien.map((v, j) => (j === i ? true : v)));
  }

  // filter(Boolean) garde seulement les true => nombre de cartes retournées
  const nbRetournees = retournees.filter(Boolean).length;
  const toutRetourne = nbRetournees === 5;

  // booster fermé
  if (cartes.length === 0) {
    return (
      <View style={styles.container}>
        <Text style={styles.compteur}>
          Album {album.length} / {TOTAL_ALBUM}
        </Text>


        <Pressable onPress={ouvrir}>
          <LinearGradient colors={["gray", "black"]} style={styles.booster}>
            <Text style={styles.boosterTexte}>BOOSTER{"\n"}ANIME</Text>
          </LinearGradient>
        </Pressable>
        <Text style={styles.indice}>
          Appui sur le booster pour l'ouvrir et découvrir 5 cartes !
        </Text>
      </View>
    );
  }

  // les 5 cartes à retourner
  return (
    <View style={styles.container}>
      {/* flexWrap fait passer les cartes à la ligne :
          3 cartes sur la 1re ligne, 2 centrées sur la 2e.
          On utilise i comme key car un même personnage
          peut sortir deux fois dans un booster. */}
      <View style={styles.grille}>
        {cartes.map((c, i) => (
          <Pressable key={i} style={styles.carte} onPress={() => retourner(i)} disabled={retournees[i]}>
            {retournees[i] ? (
              // Face visible : l'image du personnage
              <Carte image={c.image} rarete={c.rarete} name={c.nom} />
            ) : (

              // Face cachée : dos de carte
              <View
                style={[
                  styles.carteDos,
                  ["LEGENDAIRE", "MYTHIQUE", "IMPOSSIBLE"].includes(String(c.rarete).toUpperCase()) && styles.halo,
                ]}
              >
                <Text style={{ fontSize: 30 }}>✨</Text>
              </View>
            )}
          </Pressable>
        ))}
      </View>

      <Text style={styles.compteur}>{nbRetournees} / 5 retournées</Text>

      {/* Bouton grisé et inactif tant que les 5 cartes ne sont pas retournées.
          Quand on appuie, cartes redevient [] => retour à l'état 1. */}
      <Pressable
        style={[styles.bouton, !toutRetourne && styles.boutonGrise]}
        onPress={() => setCartes([])}
        disabled={!toutRetourne}
      >
        <Text style={styles.boutonTexte}>Nouveau booster</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: "center", paddingTop: 16, gap: 16, backgroundColor: "#F4F4F8" },
  compteur: { fontSize: 16, color: "#555" },
  booster: { width: 150, height: 205, borderRadius: 10, alignItems: "center", justifyContent: "center" },
  boosterTexte: { color: "white", fontSize: 18, fontWeight: "bold", textAlign: "center" },
  bouton: { width: "80%", padding: 12, borderRadius: 10, backgroundColor: "#000000", alignItems: "center" },
  boutonGrise: { backgroundColor: "#BDBDBD" },
  boutonTexte: { color: "white", fontSize: 16, fontWeight: "bold" },
  grille: { width: 360, flexDirection: "row", flexWrap: "wrap", justifyContent: "center", gap: 12 },
  carte: { width: 112, height: 195, borderRadius: 6 },
  carteDos: {
    flex: 1,
    borderRadius: 10,
    backgroundColor: "#000000",
    borderWidth: 2,
    borderColor: "gold",
    alignItems: "center",
    justifyContent: "center"
  },
  carteFace: { borderWidth: 2, borderColor: "#BDBDBD" },
  indice: { color: "black", fontSize: 13, fontWeight: "bold", textAlign: "center", paddingHorizontal: 50 },
   halo: {
    borderWidth: 3,
    borderColor: "#FFD700",      // or vif
    shadowColor: "#FFD700",      // la lueur (iOS)
    shadowOffset: { width: 0, height: 0 }, // centrée tout autour
    shadowOpacity: 1,
    shadowRadius: 14,            // taille du halo
    elevation: 14,               // équivalent Android (ombre moins colorée)
  },
});
