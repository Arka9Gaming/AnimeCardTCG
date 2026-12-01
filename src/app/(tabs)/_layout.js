import { Tabs } from "expo-router";

export default function TabsLayout() {
  return (
    <Tabs>
      <Tabs.Screen name="index" options={{ title: "Ouvrir" }} />
      <Tabs.Screen name="album" options={{ title: "Album" }} />
    </Tabs>
  );
}
