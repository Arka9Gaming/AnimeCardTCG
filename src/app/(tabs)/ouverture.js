import { LinearGradient } from "expo-linear-gradient";
import { useContext, useState } from "react";
import { ActivityIndicator, Modal, Pressable, StyleSheet, Text, Vibration, View } from "react-native";
import Carte from "../../components/Carte";
import CarteFlip from "../../components/CarteFlip";
import Indice from "../../components/Indice";
import { ouvrirBooster } from "../../components/tirage";
import { CollectionContext } from "../../context/CollectionContext";
import { RARETES } from "../../utils/rarete";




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

  const [indexOpen, setIndexOpen] = useState(false);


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
    if (String(cartes[i].rarete).toUpperCase() === "IMPOSSIBLE" || String(cartes[i].rarete).toUpperCase() === "MYTHIQUE") {
      // vibre 500 ms, pause 200 ms, vibre 500 ms
      Vibration.vibrate([0, 500]); // uniquement sur Android pour double vibration, iPhone l'ignore.
    }
    setRetournees((ancien) => ancien.map((v, j) => (j === i ? true : v)));
  }

  // filter(Boolean) garde seulement les true => nombre de cartes retournées
  const nbRetournees = retournees.filter(Boolean).length;
  const toutRetourne = nbRetournees === 5;

  const RARETE = ["COMMUNE", "RARE", "LEGENDAIRE", "MYTHIQUE", "IMPOSSIBLE"];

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
            <Indice />
          </LinearGradient>
        </Pressable>
        <Text style={styles.indice}>
          Booster 0 / 5
        </Text>
        {/* La rangée sous le booster : même largeur que le booster, donc centrée sous lui.
            Les boutons partent de la gauche : les prochains se mettront à droite du "%". */}
        <View style={styles.rangee}>
          <Pressable style={styles.boutonRond} onPress={() => {
            setIndexOpen(true);
          }}>
            <Text style={styles.boutonRondTexte}>%</Text>
          </Pressable>
        </View>

        <Modal
          visible={indexOpen}
          transparent={true}
          animationType="fade"
          onRequestClose={() => { setIndexOpen(false) }}>
          {/* Le fond sombre qui couvre tout l'écran : le toucher ferme la boîte
              (indispensable sur iPhone, qui n'a pas de bouton retour) */}
          <Pressable style={styles.fondModal} onPress={() => setIndexOpen(false)}>
            {/* Le petit rectangle centré */}
            <View style={styles.boiteModal}>
              <Text style={styles.titreModal}>Chances par carte</Text>
              {RARETE.map((r) => {
                // Couleur de la rareté (noir pour Impossible, dont la bordure est "arc-en-ciel")
                const couleur = r === "IMPOSSIBLE" ? "#000000" : RARETES[r.toLowerCase()].bordure;
                return (
                  <View key={r} style={styles.ligneChance}>
                    <View style={[styles.badgeRarete, { backgroundColor: couleur }]}>
                      <Text style={styles.texteBadge}>{r}</Text>
                    </View>
                    <Text style={[styles.pourcentage, { color: couleur }]}>
                      {RARETES[r.toLowerCase()].chance} %
                    </Text>
                  </View>
                );
              })}
              <Text style={styles.indiceModal}>Touche à côté pour fermer</Text>
            </View>
          </Pressable>
        </Modal>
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
          <CarteFlip
            key={i}
            style={styles.carte}
            retournee={retournees[i]}
            onPress={() => retourner(i)}
            face={<Carte image={c.image} rarete={c.rarete} name={c.nom} />}
            dos={
              // Ta face cachée actuelle, halo compris, sans changement
              <View
                style={[
                  styles.carteDos,
                  ["LEGENDAIRE", "MYTHIQUE", "IMPOSSIBLE"].includes(String(c.rarete).toUpperCase()) && styles.halo,
                ]}
              >
                <Text style={{ fontSize: 30 }}>✨</Text>
              </View>
            }
          />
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
  // Rangée de boutons sous le booster : même largeur (150) que lui, boutons alignés à gauche
  rangee: { width: 150, flexDirection: "row", justifyContent: "flex-start", gap: 8 },
  boutonRond: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#000000",
    alignItems: "center",
    justifyContent: "center",
  },
  boutonRondTexte: { color: "#FFFFFF", fontSize: 16, fontWeight: "bold" },
  // Fond du Modal : tout l'écran, noir à 50 % de transparence, contenu centré
  fondModal: { flex: 1, backgroundColor: "rgba(0, 0, 0, 0.5)", alignItems: "center", justifyContent: "center" },
  // Le rectangle blanc au milieu
  boiteModal: { width: "80%", backgroundColor: "#FFFFFF", borderRadius: 16, padding: 20 },
  titreModal: { fontSize: 18, fontWeight: "bold", color: "#2C1A3D", textAlign: "center", marginBottom: 12 },
  // Une ligne : le badge de la rareté à gauche, le pourcentage à droite
  ligneChance: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: "#EEE8F5",
  },
  badgeRarete: { borderRadius: 12, paddingVertical: 4, paddingHorizontal: 10 },
  texteBadge: { color: "#FFFFFF", fontSize: 11, fontWeight: "bold", letterSpacing: 0.5 },
  pourcentage: { fontSize: 16, fontWeight: "bold" },
  indiceModal: { fontSize: 12, color: "#9A8FAB", textAlign: "center", marginTop: 14 },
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
