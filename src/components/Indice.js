import { useEffect, useRef } from "react";
import { Animated, StyleSheet, View } from "react-native";

// Une onde : le cercle grossit et s'efface en 1 s, puis revient au départ d'un coup.
function onde(anim) {
    return [
        Animated.timing(anim, { toValue: 1, duration: 1000, useNativeDriver: true }),
        Animated.timing(anim, { toValue: 0, duration: 0, useNativeDriver: true }),
    ];
}

export default function Indice() {
    // anim va de 0 (début de l'onde) à 1 (fin de l'onde)
    const anim = useRef(new Animated.Value(0)).current;

    useEffect(() => {
        // 5 s de pause, puis 3 ondes (3 s), et on recommence à l'infini
        const boucle = Animated.loop(
            Animated.sequence([Animated.delay(2000), ...onde(anim), ...onde(anim), ...onde(anim)])
        );
        boucle.start();
        // PIÈGE : on arrête l'animation quand on quitte l'écran
        return () => boucle.stop();
    }, []);

    return (
        // pointerEvents="none" : l'appui traverse le cercle et touche le booster
        <View style={styles.zone} pointerEvents="none">
            <Animated.View
                style={[
                    styles.cercle,
                    {
                        // pendant l'onde : taille x0,6 -> x1,6 et opacité 0,9 -> 0
                        transform: [{ scale: anim.interpolate({ inputRange: [0, 1], outputRange: [0.6, 1.6] }) }],
                        opacity: anim.interpolate({ inputRange: [0, 0.1, 1], outputRange: [0, 0.9, 0] }),
                    },
                ]}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    // Couvre tout le booster et centre le cercle
    zone: {
        position: "absolute",
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        alignItems: "center",
        justifyContent: "center"
    },
    cercle: {
        width: 120,
        height: 120,
        borderRadius: 60,     // moitié de la largeur = rond parfait
        borderWidth: 4,
        borderColor: "white",
        shadowColor: "lightgray",
        shadowOpacity: 1,
        shadowRadius: 10,
    },
});