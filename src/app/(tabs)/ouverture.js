import { LinearGradient } from "expo-linear-gradient";
import { useContext, useEffect, useRef, useState } from "react";
import { ActivityIndicator, Animated, Modal, Pressable, StyleSheet, Text, Vibration, View } from "react-native";
import Carte from "../../components/Carte";
import CarteFlip from "../../components/CarteFlip";
import Indice from "../../components/Indice";
import { ouvrirBooster } from "../../components/tirage";
import { CollectionContext } from "../../context/CollectionContext";
import { RARETES } from "../../utils/rarete";




// Nombre total de personnages à collectionner (3 pages x 50)
const TOTAL_ALBUM = 150;
// Limite de boosters : 5 au maximum, 1 de plus toutes les 10 secondes
const MAX_BOOSTERS = 5;
const DELAI_RECHARGE = 10; // en secondes

export default function Ouvrir() {

  // cartes = les 5 cartes du booster en cours.
  // Tableau vide = aucun booster ouvert => on affiche l'état 1.
  const [cartes, setCartes] = useState([]);

  // retournees[i] vaut true si la carte numéro i est face visible.
  const [retournees, setRetournees] = useState([]);

  // nouveautes[i] vaut true si la carte numéro i n'était pas encore dans l'album
  // au moment de l'ouverture du booster (même principe que retournees).
  const [nouveautes, setNouveautes] = useState([]);

  // useContext ouvre la boîte partagée et renvoie l'objet "value" du Provider.
  // On récupère seulement ce dont l'écran Ouvrir a besoin.
  // personnages et album se lisent comme avant, ajouterCartes remplace setAlbum.
  const { personnages, album, ajouterCartes } = useContext(CollectionContext);

  const [indexOpen, setIndexOpen] = useState(false);

  // boosters = nombre de boosters disponibles (on commence plein).
  // secondes = temps restant avant le PROCHAIN booster.
  const [boosters, setBoosters] = useState(MAX_BOOSTERS);
  const [secondes, setSecondes] = useState(DELAI_RECHARGE);

  // le minuteur. Il tourne seulement s'il manque des boosters.
  // setInterval appelle la fonction toutes les 1000 ms (1 seconde).
  // Le return arrête le minuteur (clearInterval) quand boosters change
  // ou quand on quitte l'écran, sinon on aurait plusieurs minuteurs en même temps.
  useEffect(() => {
    if (boosters >= MAX_BOOSTERS) return;
    const minuteur = setInterval(() => {
      setSecondes((ancien) => ancien - 1); //(ancien) => ancien - 1, chaque seconde on -1 dans la seconde de base (ancien)
    }, 1000); // 1000 ms = 1 seconde, le minuteur tourne toutes les 1 seconde
    return () => clearInterval(minuteur);
  }, [boosters]); // relance le useEffect à chaque fois que boosters change, sinon il ne relance pas le minuteur

  // quand le compte à rebours arrive à 0,
  // on gagne 1 booster et on repart à 10 secondes.
  useEffect(() => {
    if (secondes <= 0) {
      setBoosters((ancien) => ancien + 1);
      setSecondes(DELAI_RECHARGE);
    }
  }, [secondes]);

  // Valeurs animées (comme dans Indice.js) : déplacement du booster et opacité du message
  const tremble = useRef(new Animated.Value(0)).current;
  const opaciteMessage = useRef(new Animated.Value(0)).current;

  function boosterBloque() {
    // Gauche-droite rapide (50 ms par mouvement), puis retour au centre
    Animated.sequence([
      Animated.timing(tremble, { toValue: 10, duration: 50, useNativeDriver: true }),
      Animated.timing(tremble, { toValue: -10, duration: 50, useNativeDriver: true }),
      Animated.timing(tremble, { toValue: 10, duration: 50, useNativeDriver: true }),
      Animated.timing(tremble, { toValue: -10, duration: 50, useNativeDriver: true }),
      Animated.timing(tremble, { toValue: 0, duration: 50, useNativeDriver: true }),
    ]).start();

    // Message visible d'un coup, reste 1 s, puis disparaît en 1,5 s
    opaciteMessage.setValue(1);
    Animated.sequence([
      Animated.delay(0),
      Animated.timing(opaciteMessage, { toValue: 0, duration: 1000, useNativeDriver: true }),
    ]).start();
  }


  // Tant que l'API n'a pas répondu : roue de chargement,
  // pour ne jamais tirer dans une liste vide.
  if (personnages === null) {
    return <ActivityIndicator size="large" style={{ flex: 1 }} />;
  }

  // Appui sur "Touche pour ouvrir" : on tire 5 cartes,
  // toutes face cachée, et on les ajoute à l'album.
  function ouvrir() {

    if (boosters === 0) {
      boosterBloque(); // on a plus booster ?, ca n'ouvre plus
      return;
    }
    setBoosters((ancien) => ancien - 1); // lance le minuteur, des qu'on a utilisé 1 booster



    const nouvelles = ouvrirBooster(personnages);
    setCartes(nouvelles);
    setRetournees([false, false, false, false, false]);

    // AVANT d'ajouter les cartes à l'album : une carte est nouvelle
    // si son id n'est pas (!) déjà dans l'album.
    // Après ajouterCartes, elles y seraient toutes, et aucune ne serait "nouvelle".
    setNouveautes(nouvelles.map((c) => !album.includes(c.id)));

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


  // Compte les cartes retournées (garde les true puis les compte)
  //retournees vaut par exemple [true, false, true, false, false] (true = carte retournée).
  const nbRetournees = retournees.filter(Boolean).length;
  //// true quand les 5 cartes sont retournées => active le bouton "Nouveau booster"
  const toutRetourne = nbRetournees === 5;

  // Attente = temps restant du booster en recharge + 10 s par autre booster manquant
  // Ex : il en manque 3, prochain dans 7 s => 7 + 2 * 10 = 27 s
  // Avec manquants * 10 : on afficherait 30 s, puis 20s puis 10s
  const manquants = MAX_BOOSTERS - boosters;
  const attenteTotale = manquants === 0 ? 0 : secondes + (manquants - 1) * DELAI_RECHARGE;

  const RARETE = ["COMMUNE", "RARE", "LEGENDAIRE", "MYTHIQUE", "IMPOSSIBLE"];

  // booster fermé
  if (cartes.length === 0) {
    return (
      <View style={styles.container}>
        <Text style={styles.compteur}>
          Album {album.length} / {TOTAL_ALBUM}
        </Text>


        <Pressable onPress={ouvrir}>
          <Animated.View style={{ transform: [{ translateX: tremble }] }}>
            <LinearGradient colors={["gray", "black"]} style={[styles.booster, boosters === 0 && styles.boosterVide]}>
              <Text style={styles.boosterTexte}>BOOSTER{"\n"}ANIME</Text>
              {/*l'onde s'affiche seulement s'il reste des boosters */}
              {boosters > 0 && <Indice />}
            </LinearGradient>
          </Animated.View>

          {/* Message posé devant le booster. pointerEvents="none" : l'appui le traverse */}
          <Animated.View style={[styles.message, { opacity: opaciteMessage }]} pointerEvents="none">
            <Text style={styles.messageTexte}>
              Veuillez attendre {secondes} s pour avoir le prochain booster
            </Text>
          </Animated.View>
        </Pressable>


        <View style={styles.rangeeCadres}>
          <View style={styles.cadre}>
            <Text style={styles.cadreTitre}>Recharge</Text>
            <Text style={styles.cadreValeur}>
              {manquants === 0 ? "Plein" : attenteTotale + " s"}
            </Text>
          </View>
          <View style={styles.cadre}>
            <Text style={styles.cadreTitre}>Boosters</Text>
            <Text style={styles.cadreValeur}>{boosters} / {MAX_BOOSTERS}</Text>
          </View>
        </View>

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
          // Un View autour : le map ne peut renvoyer qu'un élément par carte (l'étiquette + la carte)
          <View key={i} style={styles.emplacement}>
          {/* L'étiquette, seulement si la carte est nouvelle ET déjà retournée (pas de spoiler) */}
          {nouveautes[i] && retournees[i] && (
            <View style={styles.etiquetteNouveau}>
              <Text style={styles.texteNouveau}>NOUVEAU</Text>
            </View>
          )}
          <CarteFlip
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
          </View>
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
  boosterVide: { opacity: 0.4 },
  // Message par-dessus le booster : position absolute + 0 partout = même taille que lui
  message: {
    position: "absolute",
    top: 0,
    left: -75,
    right: -75,
    bottom: 100,
    alignItems: "center",
    justifyContent: "center",
  },
  messageTexte: {

    color: "black",
    fontSize: 14,
    fontWeight: "bold",
    textAlign: "center",
    padding: 8,
    borderRadius: 8,
    overflow: "hidden", // sinon borderRadius ne s'applique pas au fond sur iPhone
  },
  // Les deux cadres : en ligne, centrés, 12 px entre eux
  rangeeCadres: { flexDirection: "row", justifyContent: "center", gap: 12 },
  cadre: {
    width: 70,
    paddingVertical: 5,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: "#000000",
    backgroundColor: "#FFFFFF",
    alignItems: "center",
  },
  cadreTitre: { fontSize: 12, color: "#555" },
  cadreValeur: { fontSize: 15, fontWeight: "bold", color: "#000000" },
  boosterTexte: { color: "white", fontSize: 18, fontWeight: "bold", textAlign: "center" },
  bouton: { width: "80%", padding: 12, borderRadius: 10, backgroundColor: "#000000", alignItems: "center" },
  boutonGrise: { backgroundColor: "#BDBDBD" },
  boutonTexte: { color: "white", fontSize: 16, fontWeight: "bold" },
  grille: { width: 360, flexDirection: "row", flexWrap: "wrap", justifyContent: "center", gap: 12 },
  carte: { width: 112, height: 195, borderRadius: 6 },
  // La case d'une carte : même taille que la carte, pour que la grille ne bouge pas
  emplacement: { width: 112, height: 195 },
  // L'étiquette NOUVEAU : posée à cheval sur le haut de la carte (position absolue),
  // zIndex/elevation pour passer devant la carte et son halo
  etiquetteNouveau: {
    position: "absolute",
    top: -10,
    alignSelf: "center",
    zIndex: 10,
    elevation: 10,
    backgroundColor: "#FF3B5C",
    borderRadius: 10,
    paddingVertical: 3,
    paddingHorizontal: 10,
    borderWidth: 2,
    borderColor: "#FFFFFF",
  },
  texteNouveau: { color: "#FFFFFF", fontSize: 10, fontWeight: "bold", letterSpacing: 1 },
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
