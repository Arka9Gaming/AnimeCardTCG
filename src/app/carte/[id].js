import { Stack, useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import { ActivityIndicator, Image, ScrollView, Text } from "react-native";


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

    return(
        <ScrollView style={{ flex: 1 }} contentInsetAdjustmentBehavior="automatic" contentContainerStyle={{ alignItems: "center", padding: 24 }}>
            <Stack.Screen options={{ title: animeCard.name.full, headerBackTitle: "Retour" }} />
            <Image source = {{uri : animeCard.image.large}} style={{ width: 230, height: 345, borderRadius: 16 }}/>
            <Text style={{ fontSize: 26, fontWeight: "bold", textAlign: "center", marginTop: 16, color: "#2C1A3D" }}>{animeCard.name.full}</Text>
            <Text style={{ fontSize: 15, lineHeight: 22, color: "#444444", marginTop: 16 }}>{nettoyer(animeCard.description)}</Text>
        </ScrollView>
        
    );
}