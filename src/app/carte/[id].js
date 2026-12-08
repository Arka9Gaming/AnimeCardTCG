import { Stack, useLocalSearchParams } from "expo-router";
import { useContext, useEffect, useState } from "react";
import { ActivityIndicator, Image, ScrollView, Text, View } from "react-native";
import CarteHolo from "../../components/CarteHolo";
import { CollectionContext } from "../../context/CollectionContext";


const API = "https://graphql.anilist.co";

function requete(id) {
    return `{
        Character(id:${id}) {
            name { full }
            image { large }
            description
        }
    }`;
}

// Enlève les codes de mise en forme d'AniList dans la description.
// replaceAll renvoie un NOUVEAU texte où chaque morceau
// cherché est remplacé : ici par "" (rien), donc il disparaît.
function nettoyer(texte) {
    // Certains personnages n'ont pas de description : on renvoie un texte vide
    if (texte === null) {
        return "";
    }
    return texte
        .replaceAll("__", "")   // le gras : __Occupation:__
        .replaceAll("~!", "")   // début d'un spoiler
        .replaceAll("!~", "")   // fin d'un spoiler
        .replaceAll("<br>", "") // retour à la ligne du site
        // Les liens : [Gon](https://anilist.co/...) devient Gon.
        // Regex (hors cours) qui décrit le motif d'un lien :
        //   \[([^\]]+)\]  un [, puis le nom (gardé), puis un ]
        //   \([^)]+\)     une (, puis l'adresse, puis une )
        // g : tous les liens du texte. "$1" : on remet seulement le nom gardé.
        .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1");
}

export default function AnimeCardDescription(){
    const {id} = useLocalSearchParams();
    const [animeCard, setAnimeCard] = useState(null);

    // La rareté n'est pas dans la réponse d'AniList : elle vient du rang,
    // calculé dans la liste des 150 personnages du Context.
    const { personnages } = useContext(CollectionContext);

    async function chargerUnPersonnage(){
        const reponse = await fetch(API, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ query: requete(id) }),
        });
        const data = await reponse.json();
        setAnimeCard(data.data.Character);
    };

    useEffect(() => {
        chargerUnPersonnage()
    }, [id]);
    
    if (animeCard === null) {
        return <ActivityIndicator size="large" style={{ flex: 1 }} />;
    };

    // On retrouve ce personnage dans la liste du Context pour connaître sa rareté.
    // find + Number() : comme la fiche Pokémon (séance 6, diapo 4), car id est un texte.
    // Si la liste n'est pas encore là (null), perso vaut null.
    const perso = personnages === null ? null : personnages.find((p) => p.id === Number(id));

    return(
        <ScrollView style={{ flex: 1 }} contentInsetAdjustmentBehavior="automatic" contentContainerStyle={{ alignItems: "center", padding: 24 }}>
            <Stack.Screen options={{ title: animeCard.name.full, headerBackTitle: "Retour" }} />
            {/* La même carte que dans la Collection (bordure, halo, nom coloré), en grand.
                Si on ne connaît pas la rareté (personnage introuvable), on garde l'image simple. */}
            {perso ? (
                <View style={{ width: 240 }}>
                     <CarteHolo image={animeCard.image.large} rarete={perso.rarete} name={animeCard.name.full} hauteurImage={320} tailleNom={25} />
                </View>
            ) : (
                <Image source = {{uri : animeCard.image.large}} style={{ width: 230, height: 345, borderRadius: 16 }}/>
            )}
            <Text>{"\n"}</Text>
            <Text style={{ fontSize: 17, lineHeight: 26, color: "#444444", marginTop: 16 }}>{nettoyer(animeCard.description)}</Text>
        </ScrollView>
        
    );
}