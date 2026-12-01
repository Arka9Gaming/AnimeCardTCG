import { View, Text, StyleSheet } from "react-native";

export default function Ouvrir() {
  return (
    <View style={styles.container}>
      <Text>Ouverture des boosters : à venir</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: "center", justifyContent: "center" },
});
