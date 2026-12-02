import { LinearGradient } from "expo-linear-gradient";
import { useEffect, useState } from "react";
import { ActivityIndicator, Image, Pressable, StyleSheet, Text, View } from "react-native";
import { ouvrirBooster } from "../../../composant/tirage";
import { chargerPersonnages } from "./collection";

// Nombre total de personnages à collectionner (3 pages x 50)
const TOTAL_ALBUM = 150;

export default function Ouvrir() {
  // personnages = tous les personnages disponibles pour le tirage.
  // null au départ = "pas encore chargé".
  const [personnages, setPersonnages] = useState(null);

  // cartes = les 5 cartes du booster en cours.
  // Tableau vide = aucun booster ouvert => on affiche l'état 1.
  const [cartes, setCartes] = useState([]);

  // retournees[i] vaut true si la carte numéro i est face visible.
  const [retournees, setRetournees] = useState([]);

  // album = les id des personnages déjà obtenus, sans doublon.
  // (Gardé en mémoire seulement : il repart à 0 si on relance l'app.)
  const [album, setAlbum] = useState([]);

  // Au premier affichage (tableau [] = une seule fois),
  // on charge les personnages depuis l'API.
  useEffect(() => {
    chargerPersonnages().then(setPersonnages);
  }, []);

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

    // new Set(...) supprime les doublons : un personnage déjà
    // obtenu ne fait pas augmenter le compteur une 2e fois.
    //Prends l'album actuel (ancien), ajoute les id des 5 nouvelles cartes, enlève les doublons, et enregistre le résultat comme nouvel album
    setAlbum((ancien) => [...new Set([...ancien, ...nouvelles.map((c) => c.id)])]);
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
          <Pressable key={i} onPress={() => retourner(i)} disabled={retournees[i]}>
            {retournees[i] ? (
              // Face visible : l'image du personnage
              <Image source={{ uri: c.image }} style={[styles.carte, styles.carteFace]} />
            ) : (
      
              <View style={[styles.carte, styles.carteDos]} />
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
  grille: { width: 270, flexDirection: "row", flexWrap: "wrap", justifyContent: "center", gap: 10 },
  carte: { width: 80, height: 110, borderRadius: 6 },
  carteDos: { backgroundColor: "#000000", borderWidth: 2, borderColor: "gold" },
  carteFace: { borderWidth: 2, borderColor: "#BDBDBD" },
  indice: { color: "black", fontSize: 13, fontWeight: "bold", textAlign: "center", paddingHorizontal: 50 },
});
