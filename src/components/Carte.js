import { Image, StyleSheet, Text, View } from "react-native";
import { RARETES } from "../utils/rarete";
import Reflet from "./Reflet";

// Les 5 couleurs de la bordure arc-en-ciel (carte Impossible)
const ARC_EN_CIEL = ["#FF3B3B", "#FF9F1C", "#FFE14D", "#2ECC71", "#3B82F6"];

// Une carte de la collection : son image et sa rareté.
// Le style change selon la rareté (cahier des charges, section 3.1).
// hauteurImage et tailleNom ont une valeur par défaut (séance 2, diapo 17) :
// la Collection et l'Ouverture ne les donnent pas (petites cartes),
// la fiche détail les donne pour afficher une grande carte.
export default function Carte({ image, rarete, name, hauteurImage = 150, tailleNom = 10, inclinaison = null }) {
  // rarete vaut "COMMUNE", "RARE"... : RARETES utilise des noms en minuscules
  const config = RARETES[rarete.toLowerCase()];
  const sombre = rarete === "MYTHIQUE" || rarete === "IMPOSSIBLE";
  // holo = true si la carte est holographique (Légendaire, Mythique ou Impossible)
  const holo = rarete === "LEGENDAIRE" || rarete === "MYTHIQUE" || rarete === "IMPOSSIBLE";

  //reflet seulement si on a une inclinaison
  const avecReflet = holo && inclinaison !== null;

  // Le contenu de la carte : l'image et le nom de la rareté
  const contenu = (
    <View style={[styles.interieur, { backgroundColor: config.fond }]}>
      <Image source={{ uri: image }} style={[styles.image, { height: hauteurImage }]} />
      <Text
        style={[
          styles.rarete,
          { color: sombre ? "#FFFFFF" : config.bordure, fontSize: tailleNom },
          rarete === "COMMUNE" && styles.rareteCommune,
        ]}
      >
        {name}
      </Text>
       {/*posé en dernier = par-dessus l'image, coupé par overflow "hidden" */}
      {avecReflet && <Reflet rarete={rarete} inclinaison={inclinaison} />}
    </View>
  );

  // Impossible : cinq View imbriquées de couleurs différentes = bordure arc-en-ciel
  if (rarete === "IMPOSSIBLE") {
    return (
      <View style={[styles.cadre, styles.halo, { backgroundColor: ARC_EN_CIEL[0], shadowColor: config.halo }]}>
        <View style={[styles.bande, { backgroundColor: ARC_EN_CIEL[1] }]}>
          <View style={[styles.bande, { backgroundColor: ARC_EN_CIEL[2] }]}>
            <View style={[styles.bande, { backgroundColor: ARC_EN_CIEL[3] }]}>
              <View style={[styles.bande, { backgroundColor: ARC_EN_CIEL[4] }]}>
                {contenu}
              </View>
            </View>
          </View>
        </View>
      </View>
    );
  }

  // Mythique : deux View imbriquées = double bordure violette
  if (rarete === "MYTHIQUE") {
    return (
      <View style={[styles.cadre, styles.halo, { borderWidth: 2, borderColor: config.bordure, shadowColor: config.halo, backgroundColor: config.fond }]}>
        <View style={[styles.doubleBordure, { borderColor: config.bordure }]}>
          {contenu}
        </View>
      </View>
    );
  }

  // Commune, Rare, Légendaire : une seule bordure, plus ou moins épaisse
  return (
    <View
      style={[
        styles.cadre,
        { borderColor: config.bordure, borderWidth: rarete === "COMMUNE" ? 1 : 3 },
        rarete === "LEGENDAIRE" && [styles.halo, { shadowColor: config.halo }],
      ]}
    >
      {contenu}
    </View>
  );
}

const styles = StyleSheet.create({
  cadre: { flex: 1, borderRadius: 10, overflow: "visible" },
  bande: { flex: 1, padding: 2, borderRadius: 9 },
  doubleBordure: { flex: 1, margin: 2, borderWidth: 1, borderRadius: 7 },
  interieur: { flex: 1, padding: 4, borderRadius: 8, overflow: "hidden" },
  image: { width: "100%", height: 150, borderRadius: 6 },
  rarete: { fontSize: 10, fontWeight: "bold", textAlign: "center", marginTop: 4, letterSpacing: 0.5 },
  rareteCommune: { color: "#777777" },
  // Halo : une ombre colorée (iPhone) + elevation (Android)
  halo: { shadowOpacity: 0.9, shadowRadius: 8, shadowOffset: { width: 0, height: 0 }, elevation: 8 },
});
