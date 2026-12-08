// Le capteur est maintenant lu dans CarteHolo Reflet reçoit juste l'inclinaison.
import { LinearGradient } from "expo-linear-gradient";
import { Animated, StyleSheet } from "react-native";

// Couleurs du reflet selon la rareté (transparent sur les bords = bande douce)
const COULEURS = {
  LEGENDAIRE: ["transparent", "rgba(255,248,200,0.6)", "transparent"],
  MYTHIQUE: ["transparent", "rgba(220,180,255,0.6)", "transparent"],
  IMPOSSIBLE: ["transparent", "rgba(255,80,80,0.45)", "rgba(255,230,80,0.45)", "rgba(80,220,120,0.45)", "rgba(80,140,255,0.45)", "transparent"],
};

// Bande de lumière posée sur la carte, qui glisse quand on penche le téléphone
export default function Reflet({ rarete, inclinaison }) {
  // Penché de 0.5 = bande décalée de 120 px (gauche/droite) et 60 px (haut/bas)
  const decalageX = inclinaison.x.interpolate({ inputRange: [-0.5, 0.5], outputRange: [-120, 120], extrapolate: "clamp" });
  const decalageY = inclinaison.y.interpolate({ inputRange: [-0.5, 0.5], outputRange: [-60, 60], extrapolate: "clamp" });

  return (
    // pointerEvents="none" le reflet ne bloque pas les clics sur la carte
    <Animated.View
      pointerEvents="none"
      style={[styles.bande, { transform: [{ translateX: decalageX }, { translateY: decalageY }, { rotate: "20deg" }] }]}
    >
      <LinearGradient colors={COULEURS[rarete]} start={{ x: 0, y: 0.5 }} end={{ x: 1, y: 0.5 }} style={styles.degrade} />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  // Bande plus haute que la carte, pour couvrir les coins même penchée
  bande: { position: "absolute", top: "-50%", bottom: "-50%", left: "30%", width: "40%" },
  degrade: { flex: 1 },
});
