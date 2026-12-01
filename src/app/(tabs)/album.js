import { useState, useEffect } from "react";
import { View, Image, FlatList, ActivityIndicator, StyleSheet } from "react-native";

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

export default function Album() {
  const [cartes, setCartes] = useState(null);

  useEffect(() => {
    async function charger() {
      let toutes = [];

      for (let page = 1; page <= NB_PAGES; page++) {
        const reponse = await fetch(API, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ query: requete(page) }),
        });
        const data = await reponse.json();

        const liste = data.data.Page.characters.map((perso) => ({
          id: perso.id,
          nom: perso.name.full,
          image: perso.image.large,
          favoris: perso.favourites,
        }));

        toutes = [...toutes, ...liste];
      }

      setCartes(toutes);
    }
    charger();
  }, []);

  if (cartes === null) {
    return <ActivityIndicator size="large" style={{ flex: 1 }} />;
  }

  return (
    <FlatList
      data={cartes}
      keyExtractor={(item) => String(item.id)}
      numColumns={3}
      columnWrapperStyle={{ gap: 8 }}
      contentContainerStyle={{ padding: 8, gap: 8 }}
      renderItem={({ item }) => (
        <View style={styles.carte}>
          <Image source={{ uri: item.image }} style={styles.image} />
        </View>
      )}
    />
  );
}

const styles = StyleSheet.create({
  carte: { flex: 1 },
  image: { width: "100%", height: 170, borderRadius: 8 },
});
