import AsyncStorage from "@react-native-async-storage/async-storage";
import { createContext, useEffect, useState } from "react";
import { chargerPersonnages } from "../components/api";

// ÉTAPE 1 : créer la "boîte" partagée.
// createContext fabrique un objet que tous les écrans pourront lire.
// null = valeur par défaut si un écran lit la boîte sans fournisseur autour.
// On l'exporte pour que les écrans puissent l'importer.
export const CollectionContext = createContext(null);

// ÉTAPE 2 : le "fournisseur" (Provider).
// C'est un composant comme les autres, avec un useState à l'intérieur.
// children = tout ce qu'on écrira entre <CollectionProvider> et </CollectionProvider>
// (comme children dans ton composant Title du Pokédex).
export function CollectionProvider({ children }) {
  // Les 150 personnages de l'API. null = pas encore chargés.
  // Ce state était avant dans ouverture.js ET dans collection.js :
  // maintenant on charge une seule fois pour toute l'app.
  const [personnages, setPersonnages] = useState(null);

  // Les id des personnages obtenus, sans doublon.
  // Avant, ce state était dans ouverture.js. Ici, tous les écrans le voient.
  const [album, setAlbum] = useState([]);

  async function charger_collection(){
    const collection = await AsyncStorage.getItem("album");
    if(collection !== null){
      setAlbum(JSON.parse(collection));
    }
  }

  // Chargement des personnages au démarrage de l'app (une seule fois grâce au []).
  useEffect(() => {
    chargerPersonnages().then(setPersonnages);
    charger_collection();
  }, []);

  // ÉTAPE 3 : une fonction pour ajouter les cartes d'un booster à l'album.
  // new Set(...) enlève les doublons, [... ] le retransforme en tableau.
  function ajouterCartes(cartes) {
    const nouveaux = [...new Set([...album, ...cartes.map((c) => c.id)])];
    setAlbum(nouveaux);
    AsyncStorage.setItem("album", JSON.stringify(nouveaux));
  }

  function vider_collection(){
    setAlbum([]);
    AsyncStorage.setItem("album", JSON.stringify([]));
  }

  // ÉTAPE 4 : on met dans la boîte ce que les écrans pourront lire.
  // value = un objet : chaque écran prendra ce dont il a besoin.
  // PIÈGE : on écrit {{ ... }} : les premières accolades = du JavaScript dans le JSX,
  // les secondes = l'objet (même chose que style={{ flex: 1 }}).
  return (
    <CollectionContext.Provider value={{ personnages, album, ajouterCartes, vider_collection }}>
      {children}
    </CollectionContext.Provider>
  );
}