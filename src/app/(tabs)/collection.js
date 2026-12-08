import { router } from "expo-router";
import { useContext, useState } from "react";
import { ActivityIndicator, FlatList, Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import Carte from "../../components/Carte";
import { CollectionContext } from "../../context/CollectionContext";
import { RARETES } from "../../utils/rarete";

// chargerPersonnages n'est plus ici : elle est dans src/composant/api.js
// (c'est le Context qui l'appelle). La version avec rang et rarete du collègue
// doit donc aller dans api.js, sinon les filtres de rareté ne marchent pas.

const RARETE = ["TOUTES", "COMMUNE", "RARE", "LEGENDAIRE", "MYTHIQUE", "IMPOSSIBLE"];

// -------------------------------------------------------------
// Composant de l'écran Album
// -------------------------------------------------------------
export default function Album() {
  //les personnages et l'album viennent du Context
  const { personnages, album, ajouterPersonnage, vider_collection } = useContext(CollectionContext);

  //le filtre de rareté et le texte de recherche
  // restent locaux à l'écran Album (useState).
  // PIÈGE : les useState doivent être AVANT le "if ... return" ci-dessous.
  const [rarete, setRarete] = useState("TOUTES");
  const [searchBarText, setsearchBarText] = useState("");
  const [gotOnly, setGotOnly] = useState(false);


  // Tant que les données ne sont pas arrivées : roue de chargement
  if (personnages === null) {
    return <ActivityIndicator size="large" style={{ flex: 1 }} />;
  }

  // filtres. "cartes" est remplacé par "personnages".
  const visibles = rarete === "TOUTES" ? personnages : personnages.filter((c) => c.rarete === rarete);
  const resultats = visibles.filter((c) => c.nom.toLowerCase().includes(searchBarText.toLowerCase()));
  const obtenues = gotOnly ? resultats.filter((c) => album.includes(c.id)) : resultats;

  return (
    <FlatList
      data={obtenues}
      //redessine la liste quand album change
      extraData={album}
      keyExtractor={(item) => String(item.id)}
      numColumns={3}
      columnWrapperStyle={{ gap: 10 }}
      contentContainerStyle={{ padding: 10, gap: 10 }}
      ListEmptyComponent={
        <View style={styles.vide}>
          <Text style={styles.videIcone}>🔍</Text>
          <Text style={styles.videTitre}>Aucune carte trouvée</Text>
          <Text style={styles.videTexte}>Essaie un autre nom ou une autre rareté.</Text>
        </View>
      }
      ListHeaderComponent={
        <View style={styles.entete}>
          {/* Le compteur, placé au-dessus de la barre de recherche */}
          <Text style={styles.compteur}>
            {album.length} / {personnages.length}
          </Text>

          {/* La barre : un View en ligne qui contient le champ, puis la croix à droite */}
          <View style={styles.ligne}>
            <View style={styles.barre}>
              <TextInput
                value={searchBarText}
                onChangeText={setsearchBarText}
                placeholder="🔍  Rechercher une carte..."
                placeholderTextColor="#9A8FAB"
                style={styles.recherche}
              />
              {searchBarText !== "" && (
                <Pressable style={styles.effacer} onPress={() => setsearchBarText("")}>
                  <Text style={styles.texteEffacer}>✕</Text>
                </Pressable>
              )}

            </View>

            <Pressable
              style={[styles.filtreGot, gotOnly ? styles.filtreActifGot : styles.filtreNonActifGot]}
              onPress={() => setGotOnly(!gotOnly)}
            >
              <Text style={styles.texteFiltreGot}>OBTENUES</Text>
            </Pressable>
          </View>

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

            <Pressable onPress={()=>vider_collection()}>
              <Text>CLEAR</Text>
            </Pressable>
          </View>
        </View>
      }
      renderItem={({ item }) => {
        //true si l'id de ce personnage est dans album
        const obtenue = album.includes(item.id);

        return (
          <Pressable
            style={styles.carte}
            onPress={() => router.push(`/carte/${item.id}`)}
            // une carte masquée ne s'ouvre pas
            disabled={!obtenue}
          >
            {/* Obtenue : le composant Carte (bordure selon la rareté).
                Pas obtenue : dos de carte. Carte n'a pas de mode "face cachée",
                donc on garde la View carteDos. */}
            {obtenue ? (
              <Carte image={item.image} rarete={item.rarete} name={item.nom} />
            ) : (
              <View style={styles.carteDos}>
                <Text style={{ fontSize: 30 }}>✨</Text>
                {/* Couleur de la rareté (bordure dans RARETES). Impossible n'a pas de couleur
                    ("arc-en-ciel") : on prend son halo, blanc. */}
                {/* Le rond (pastille) autour du nom : bordure de la même couleur que le texte */}
                <View
                  style={[
                    styles.pastilleDos,
                    {
                      borderColor:
                        item.rarete === "IMPOSSIBLE"
                          ? RARETES.impossible.halo
                          : RARETES[item.rarete.toLowerCase()].bordure,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.texteDos,
                      {
                        color:
                          item.rarete === "IMPOSSIBLE"
                            ? RARETES.impossible.halo
                            : RARETES[item.rarete.toLowerCase()].bordure,
                      },
                    ]}
                  >
                    {item.rarete}
                  </Text>
                </View>
              </View>
            )}
          </Pressable>
        );
      }}
    />
  );
}

const styles = StyleSheet.create({
  // maxWidth : une carte ne dépasse jamais 1/3 de la largeur, même s'il n'y a qu'un résultat
  carte: { flex: 1, maxWidth: "31%" },
  // Le dos de carte : hauteur proche de celle du composant Carte (image 150 + nom + marges)
  // pour que les cartes masquées et révélées soient alignées. Ajuste si besoin.
  carteDos: {
    width: "100%",
    height: 180,
    borderRadius: 10,
    backgroundColor: "#000000",
    borderWidth: 2,
    borderColor: "gold",
    alignItems: "center",
    justifyContent: "center"
  },
  // La pastille arrondie, posée en bas du dos de carte (position absolue)
  pastilleDos: {
    position: "absolute",
    bottom: 10,
    borderWidth: 1,
    borderRadius: 8,
    paddingVertical: 1,
    paddingHorizontal: 3,
    backgroundColor: "rgba(255, 255, 255, 0.08)",
  },
  // Le nom de la rareté dans la pastille
  texteDos: { fontSize: 6.5, fontWeight: "bold", letterSpacing: 0.2 },
  compteur: { fontSize: 16, color: "#555", textAlign: "center" },
  // Le message quand aucune carte ne correspond à la recherche
  vide: { alignItems: "center", marginTop: 48, paddingHorizontal: 24 },
  videIcone: { fontSize: 40, marginBottom: 8 },
  videTitre: { fontSize: 18, fontWeight: "bold", color: "#2C1A3D" },
  videTexte: { fontSize: 14, color: "#7A6F8A", marginTop: 4, textAlign: "center" },
  // L'en-tête : compteur, barre de recherche, puis rangée de boutons
  entete: { gap: 10, marginBottom: 6 },
  // La barre arrondie : en ligne (row) pour mettre la croix à droite du champ
  barre: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderWidth: 1.5,
    borderColor: "#D9D0E6",
    borderRadius: 24,
    paddingLeft: 16,
    paddingRight: 6,
  },
  // Le champ prend toute la place restante (flex: 1), la croix garde sa taille
  recherche: { flex: 1, paddingVertical: 10, fontSize: 15, color: "#2C1A3D" },
  effacer: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: "#EEE8F5",
    alignItems: "center",
    justifyContent: "center",
  },
  texteEffacer: { fontSize: 13, fontWeight: "bold", color: "#6B5B80" },
  // La rangée de boutons : ils passent à la ligne s'il n'y a plus de place
  filtres: { flexDirection: "row", flexWrap: "wrap", justifyContent: "center", gap: 6 },
  bouton: { borderWidth: 1.5, borderRadius: 20, paddingVertical: 6, paddingHorizontal: 12, backgroundColor: "#FFFFFF" },
  texteBouton: { fontSize: 11, fontWeight: "bold", letterSpacing: 0.5 },
  ligne: { flexDirection: "row", alignItems: "center", gap: 8 },
  filtreGot: { borderWidth: 1.5, borderColor: "#D9D0E6", borderRadius: 20, paddingVertical: 10, paddingHorizontal: 14, backgroundColor: "#FFFFFF" },
  filtreActifGot: { backgroundColor: "#37c237" },
  filtreNonActifGot: { backgroundColor: "lightgray" },
  texteFiltreGot: { fontSize: 13, fontWeight: "bold", color: "#2C1A3D" },
});
