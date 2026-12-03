import { Tabs } from "expo-router";
// même chemin que dans ouverture.js : on remonte 3 dossiers jusqu'à la racine
import { CollectionProvider } from "../../context/CollectionContext";

export default function TabsLayout() {
  return (
    // tout ce qui est à l'intérieur (les 2 onglets) peut lire le Context
    <CollectionProvider>
      <Tabs>
        <Tabs.Screen name="ouverture" options={{ title: "Ouvrir" }} />
        <Tabs.Screen name="collection" options={{ title: "Collection" }} />
      </Tabs>
    </CollectionProvider>
  );
}
