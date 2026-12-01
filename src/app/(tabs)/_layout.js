import { Tabs } from "expo-router";

export default function TabsLayout() {
  return (
    <Tabs>
      <Tabs.Screen name="ouverture" options={{ title: "Ouvrir" }} />
      <Tabs.Screen name="collection" options={{ title: "Collection" }} />
    </Tabs>
  );
}
