import { useEffect, useRef } from "react";
import { Animated, Pressable, StyleSheet } from "react-native";

// Carte qui se retourne avec une rotation.
// dos et face sont du JSX : tu y mets ce que tu affiches déjà.
export default function CarteFlip({ retournee, onPress, style, dos, face }) {
  // anim : 0 = face cachée, 1 = face visible
  const anim = useRef(new Animated.Value(0)).current;

  // Dès que retournee passe à true, on lance la rotation
  useEffect(() => {
    if (retournee) {
      Animated.timing(anim, { toValue: 1, duration: 400, useNativeDriver: true }).start();
    } else {
      anim.setValue(0); // nouveau booster : on remet la carte face cachée
    }
  }, [retournee]);

  // Le dos tourne de 0 à 180°, la face de 180° à 360°
  const rotationDos = anim.interpolate({ inputRange: [0, 1], outputRange: ["0deg", "180deg"] });
  const rotationFace = anim.interpolate({ inputRange: [0, 1], outputRange: ["180deg", "360deg"] });

  // À mi-chemin (carte vue de profil), on cache le dos et on montre la face
  const opaciteDos = anim.interpolate({ inputRange: [0, 0.5, 0.501, 1], outputRange: [1, 1, 0, 0] });
  const opaciteFace = anim.interpolate({ inputRange: [0, 0.5, 0.501, 1], outputRange: [0, 0, 1, 1] });

  return (
    <Pressable style={style} onPress={onPress} disabled={retournee}>
      {/* perspective : donne l'effet 3D de profondeur */}
      <Animated.View style={[styles.cote, { opacity: opaciteDos, transform: [{ perspective: 800 }, { rotateY: rotationDos }] }]}>
        {dos}
      </Animated.View>
      <Animated.View style={[styles.cote, { opacity: opaciteFace, transform: [{ perspective: 800 }, { rotateY: rotationFace }] }]}>
        {face}
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  // Les deux côtés sont empilés l'un sur l'autre et remplissent la case
  cote: { position: "absolute", top: 0, left: 0, right: 0, bottom: 0 },
});