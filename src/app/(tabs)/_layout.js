import { MaterialCommunityIcons } from "@expo/vector-icons";
import { Tabs } from "expo-router";

// Le CollectionProvider est maintenant dans le _layout.js racine (src/app/_layout.js),
// pour que la fiche carte/[id] puisse aussi lire le Context.
export default function TabsLayout() {
  return (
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
  );
}
