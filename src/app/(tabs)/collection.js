import { router } from "expo-router";
import { useContext } from "react";
import { ActivityIndicator, FlatList, Image, Pressable, StyleSheet, Text, View } from "react-native";
import { CollectionContext } from "../../context/CollectionContext";

// -------------------------------------------------------------
// Composant de l'écran Album
// -------------------------------------------------------------

const TOTAL_ALBUM = 150;
export default function Album() {
  // useContext ouvre la boîte partagée et renvoie l'objet "value" du Provider.
  // On récupère seulement ce dont l'écran Album a besoin.
  // personnages et album se lisent comme avant, ajouterCartes remplace setAlbum.
  const { personnages, album } = useContext(CollectionContext);
  // Tant que les données ne sont pas arrivées : roue de chargement

  if (personnages === null) {
    return <ActivityIndicator size="large" style={{ flex: 1 }} />;
  }

  return (
    <FlatList
      data={personnages}
      extraData={album} // ceinture de sécurité : si renderItem ne redessine pas, on force avec extraData
      keyExtractor={(item) => String(item.id)}
      numColumns={3}
      columnWrapperStyle={{ gap: 8 }}
      contentContainerStyle={{ padding: 8, gap: 8 }}
      ListHeaderComponent={<Text style={styles.compteur}> {album.length} / {TOTAL_ALBUM} </Text>}
      renderItem={({ item }) => {
        // includes : true si l'id de ce personnage est inclus dans album, sinon false
        const obtenue = album.includes(item.id);

        return (
          <Pressable
            style={styles.carte}
            onPress={() => router.push(`/carte/${item.id}`)}
            // Bonus : une carte masquée ne s'ouvre pas (comme le bouton "Nouveau booster")
            disabled={!obtenue}
          >
            {obtenue ? (<Image source={{ uri: item.image }} style={styles.image} />) : (<View style={styles.carteDos} />)}
            {/*les lignes en double ont été supprimées */}
          </Pressable>
        );
      }}
    />
  );
}

const styles = StyleSheet.create({
   carte: { flex: 1 },
  compteur: { fontSize: 16, color: "#555" },
  image: { width: "100%", height: 170, borderRadius: 8 },
  carteDos: {
    width: "100%",
    height: 170,
    borderRadius: 8,
    backgroundColor: "#000000",
    borderWidth: 2,
    borderColor: "gold",
  } 
});
