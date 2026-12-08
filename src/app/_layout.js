import { Stack } from "expo-router";
import { CollectionProvider } from "../context/CollectionContext";

export default function RootLayout() {
  return (
    // Le Context est placé ici, au plus haut niveau (cahier des charges, section 5.2) :
    // les onglets ET la fiche carte/[id] peuvent le lire.
    <CollectionProvider>
      <Stack>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      </Stack>
    </CollectionProvider>
  );
}
