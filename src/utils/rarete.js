export const RARETES = {
    commune: { chance: 75, rangMax: 150, bordure: "#B0B0B0", fond: "#FFFFFF" },
    rare: { chance: 20, rangMax: 50, bordure: "#2F5BEA", fond: "#EEF2FF" },
    legendaire: { chance: 4, rangMax: 15, bordure: "#E6B422", fond: "#FFF8E1", halo: "#FFD700" },
    mythique: { chance: 0.9, rangMax: 5, bordure: "#8E44AD", fond: "#2C1A3D", halo: "#B266FF" },
    impossible: { chance: 0.1, rangMax: 1, bordure: "arc-en-ciel", fond: "#000000", halo: "#FFFFFF" },
};

export function getRarete(rank){
    if(rank <= RARETES.commune.rangMax && rank > RARETES.rare.rangMax)return "COMMUNE";
    else if(rank > RARETES.legendaire.rangMax && rank <= RARETES.rare.rangMax)return "RARE";
    else if(rank > RARETES.mythique.rangMax && rank <= RARETES.legendaire.rangMax)return "LEGENDAIRE";
    else if(rank > RARETES.impossible.rangMax && rank <= RARETES.mythique.rangMax)return "MYTHIQUE";
    else if(rank == 1)return "IMPOSSIBLE";
}