import { useEffect, useState } from "react";
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from "react-native";
import { ouvrirBooster } from "../../../composant/tirage";
import { chargerPersonnages } from "./collection";

export default function Ouvrir() {
  // personnages = tous les personnages disponibles pour le tirage.
  // null au départ = "pas encore chargé".
  const [personnages, setPersonnages] = useState(null);

  // cartes = les 5 cartes du dernier booster ouvert.
  // Tableau vide au départ = aucun booster ouvert.
  const [cartes, setCartes] = useState([]);

  // Au premier affichage de l'écran (tableau [] = une seule fois),
  // on charge les personnages puis on les range dans l'état.
  useEffect(() => {
    chargerPersonnages().then(setPersonnages);
  }, []);

  // Tant que l'API n'a pas répondu, on affiche une roue de
  // chargement. Cela évite de tirer dans une liste vide.
  if (personnages === null) {
    return <ActivityIndicator size="large" style={{ flex: 1 }} />;
  }

  return (
    <View style={styles.container}>
      {/* Bouton du booster : un appui tire 5 nouvelles cartes.
          setCartes remplace l'ancien booster et React réaffiche
          automatiquement l'écran avec les nouvelles cartes. */}
      <Pressable onPress={() => setCartes(ouvrirBooster(personnages))}>
        <Text>Ouvrir un booster</Text>
      </Pressable>

      {/* Affichage du nom de chaque carte tirée.
          On utilise la position (i) comme key et pas l'id, car
          un même personnage peut sortir deux fois dans un booster
          et React exige des key uniques. */}
      {cartes.map((c, i) => (
        <Text key={i}>{c.nom}</Text>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: "center", justifyContent: "center" },
});

