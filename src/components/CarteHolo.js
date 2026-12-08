// La carte de la fiche détail : elle penche en 3D avec le téléphone (toutes les raretés)
import { Accelerometer } from "expo-sensors";
import { useEffect, useRef } from "react";
import { Animated, StyleSheet, View } from "react-native"; // MODIFIÉ : + View
import { RARETES } from "../utils/rarete";
import Carte from "./Carte";

// Couleur de la lumière : halo si la rareté en a un, sinon la bordure
function couleurLumiere(rarete) {
  const config = RARETES[rarete.toLowerCase()];
  return config.halo ? config.halo : config.bordure;
}

// Impossible : une couleur de l'arc-en-ciel par côté
const ARC_EN_CIEL = { gauche: "#FF3B3B", haut: "#FFE14D", droite: "#2ECC71", bas: "#3B82F6" };

// 4 contours de plus en plus grands et de plus en plus pâles = un halo flou
const ANNEAUX = [
  { ecart: 2, opacite: 0.9 },
  { ecart: 6, opacite: 0.5 },
  { ecart: 10, opacite: 0.25 },
  { ecart: 14, opacite: 0.1 },
];

// Un seul côté a une bordure : avec borderRadius, elle s'affine dans les coins arrondis
const BORD = {
  gauche: { borderLeftWidth: 4 },
  droite: { borderRightWidth: 4 },
  haut: { borderTopWidth: 4 },
  bas: { borderBottomWidth: 4 },
};

// La lumière d'un côté : elle épouse la forme de la carte (coins compris)
function Lueur({ cote, couleur, opacite }) {
  return (
    <Animated.View style={[styles.remplir, { opacity: opacite }]}>
      {ANNEAUX.map((a) => (
        <View
          key={a.ecart}
          style={[
            BORD[cote],
            {
              position: "absolute",
              top: -a.ecart, bottom: -a.ecart, left: -a.ecart, right: -a.ecart,
              borderRadius: 10 + a.ecart, // 10 = arrondi de la carte (styles.cadre)
              borderColor: couleur,
              opacity: a.opacite,
            },
          ]}
        />
      ))}
    </Animated.View>
  );
}

const SENSIBILITE = 1.75; 
const EN_DEGRES = 180 / Math.PI; // radians (Math.atan2) -> degrés
const LISSAGE = 0.1; // 20 % de la nouvelle mesure à chaque fois : enlève les tremblements
const RETOUR = 0.03; // la position "face à l'écran" suit la main en 2-3 secondes
const MAX_DEGRES = 46; // la carte ne tourne pas plus que 46°

export default function CarteHolo({ image, rarete, name, hauteurImage, tailleNom }) {
  // inclinaison : de combien la carte penche (de -0.5 à 0.5, utilisé par la rotation, les lumières et le reflet)
  const inclinaison = useRef(new Animated.ValueXY({ x: 0, y: 0 })).current;
  // lisse : la mesure du capteur, adoucie
  const lisse = useRef(null);
  // neutre : la position où l'utilisateur tient son téléphone face à lui (carte droite)
  const neutre = useRef(null);

  useEffect(() => {
    Accelerometer.setUpdateInterval(50); // une mesure toutes les 50 ms

    const abonnement = Accelerometer.addListener(({ x, y, z }) => {
      // 1re mesure : la position actuelle devient la position "face à l'écran"
      if (lisse.current === null) {
        lisse.current = { x, y, z };
        neutre.current = { x, y, z };
      }

      // ÉTAPE 1 : on adoucit la mesure (moyenne entre l'ancienne et la nouvelle)
      const l = lisse.current;
      lisse.current = {
        x: l.x + (x - l.x) * LISSAGE,
        y: l.y + (y - l.y) * LISSAGE,
        z: l.z + (z - l.z) * LISSAGE,
      };

      // ÉTAPE 2 : la position neutre rejoint doucement la main.
      // Si on garde le téléphone immobile, la carte se remet droite toute seule.
      const n = neutre.current;
      neutre.current = {
        x: n.x + (lisse.current.x - n.x) * RETOUR,
        y: n.y + (lisse.current.y - n.y) * RETOUR,
        z: n.z + (lisse.current.z - n.z) * RETOUR,
      };

      // ÉTAPE 3 : de combien de degrés le téléphone a tourné par rapport à la position neutre
      const m = lisse.current;
      const p = neutre.current;
      // gauche/droite : angle entre x et le reste de la gravité
      const gaucheDroite = (Math.atan2(m.x, Math.hypot(m.y, m.z)) - Math.atan2(p.x, Math.hypot(p.y, p.z))) * EN_DEGRES;
      // avant/arrière : angle entre les deux directions (y, z), sans saut à 180°
      const avantArriere = Math.atan2(m.z * p.y - m.y * p.z, m.y * p.y + m.z * p.z) * EN_DEGRES;

      // ÉTAPE 4 : 50° de téléphone = 0.5 = carte tournée de 50° (au-delà, on bloque)
      Animated.timing(inclinaison, {
        toValue: { x: gaucheDroite * SENSIBILITE / (2 * MAX_DEGRES), y: avantArriere * SENSIBILITE / (2 * MAX_DEGRES) },
        duration: 50,
        useNativeDriver: true,
      }).start();
    });

    // On arrête d'écouter le capteur quand on quitte la fiche
    return () => abonnement.remove();
  }, []);

  // 0.5 = MAX_DEGRES ; clamp = la carte ne dépasse jamais cet angle
  const rotationY = inclinaison.x.interpolate({ inputRange: [-0.5, 0.5], outputRange: [-MAX_DEGRES + "deg", MAX_DEGRES + "deg"], extrapolate: "clamp" });
  const rotationX = inclinaison.y.interpolate({ inputRange: [-0.5, 0.5], outputRange: [MAX_DEGRES + "deg", -MAX_DEGRES + "deg"], extrapolate: "clamp" });
  // MODIFIÉ (fin)

  // Intensité de chaque lumière : 0.3 à plat, 1 du côté opposé à la pente, 0 du côté penché
  const fort = { inputRange: [-0.5, 0, 0.5], outputRange: [1, 0.3, 0], extrapolate: "clamp" };
  const faible = { inputRange: [-0.5, 0, 0.5], outputRange: [0, 0.3, 1], extrapolate: "clamp" };
  const opaciteDroite = inclinaison.x.interpolate(fort);   // penché à gauche = droite plus forte
  const opaciteGauche = inclinaison.x.interpolate(faible);
  const opaciteBas = inclinaison.y.interpolate(faible);
  const opaciteHaut = inclinaison.y.interpolate(fort);

  const impossible = rarete === "IMPOSSIBLE";
  const couleur = couleurLumiere(rarete);

  return (
    // perspective : donne la profondeur 3D (comme dans CarteFlip)
    <Animated.View style={{ transform: [{ perspective: 800 }, { rotateX: rotationX }, { rotateY: rotationY }] }}>
      {/*  les 4 lumières, dessinées AVANT la carte donc derrière elle */}
      <Lueur cote="gauche" couleur={impossible ? ARC_EN_CIEL.gauche : couleur} opacite={opaciteGauche} />
      <Lueur cote="droite" couleur={impossible ? ARC_EN_CIEL.droite : couleur} opacite={opaciteDroite} />
      <Lueur cote="haut" couleur={impossible ? ARC_EN_CIEL.haut : couleur} opacite={opaciteHaut} />
      <Lueur cote="bas" couleur={impossible ? ARC_EN_CIEL.bas : couleur} opacite={opaciteBas} />
      <Carte image={image} rarete={rarete} name={name} hauteurImage={hauteurImage} tailleNom={tailleNom} inclinaison={inclinaison} />
    </Animated.View>
  );
}

// prend toute la place de la carte (les anneaux dépassent autour)
const styles = StyleSheet.create({
  remplir: { position: "absolute", top: 0, bottom: 0, left: 0, right: 0 },
});
