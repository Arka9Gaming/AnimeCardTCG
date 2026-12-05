import { MaterialCommunityIcons } from "@expo/vector-icons";
import { Tabs } from "expo-router";
// même chemin que dans ouverture.js : on remonte 3 dossiers jusqu'à la racine
import { CollectionProvider } from "../../context/CollectionContext";

export default function TabsLayout() {
  return (
    // tout ce qui est à l'intérieur (les 2 onglets) peut lire le Context
    <CollectionProvider>
      <Tabs
        // Couleurs de l'onglet actif / inactif (texte + icône), pour toute la barre
        screenOptions={{ tabBarActiveTintColor: "#2C1A3D", tabBarInactiveTintColor: "#9A8FAB" }}
      >
        <Tabs.Screen
          name="ouverture"
          options={{
            title: "Ouvrir",
            // tabBarIcon : une fonction qui renvoie l'icône.
            // focused = true si l'onglet est sélectionné : icône pleine, sinon contour.
            tabBarIcon: ({ color, size, focused }) => (
              <MaterialCommunityIcons name={focused ? "cards" : "cards-outline"} size={size} color={color} />
            ),
          }}
        />
        <Tabs.Screen
          name="collection"
          options={{
            title: "Collection",
            tabBarIcon: ({ color, size, focused }) => (
              <MaterialCommunityIcons name={focused ? "view-grid" : "view-grid-outline"} size={size} color={color} />
            ),
          }}
        />
      </Tabs>
    </CollectionProvider>
  );
}
