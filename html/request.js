import { dicts } from "./dicts.js";

const requestCache = {};

export const requestMissionsForTime = async (time) => {
    const [seed, cycle, missionsRaw] = await requestMissions(time)
    if(!missionsRaw) return missionsRaw
    return missionsRaw.map(hydrateMission)
}

const requestMissions = async (time) => {
    const file = getTimeForRequest(time)

    if (file in requestCache)
        return requestCache[file];

    const response = await fetch(`../minified/${file}.json`);

    if (!response.ok) {
        console.log(`Responded with ${response.status}.`, response);
        return null;
    }
    try {
        const data = await response.json();
        requestCache[file] = data;
        return data;
    } catch (error) {
        console.log(`Failed to parse response JSON.`, error);
        return null;
    }
};

const getTimeForRequest = (time) => {
    const MINUTES = 60 * 1000
    const roundedTime = time - (time % (30 * MINUTES)) + (15 * MINUTES)
    return new Date(roundedTime).toISOString().slice(0, -5).replace('T', ' ')
};

export const hydrateMission = ([name, primary, secondary, mutator, duration, complexity, biome, warnings, seasons]) => ({
    name: `${dicts.words.first[name[0]]} ${dicts.words.last[name[1]]}`,
    biome: dicts.biome[biome],
    primary: dicts.primary[primary],
    secondary: dicts.secondary[secondary],
    duration: duration,
    complexity: complexity,
    mutator: dicts.mutator[mutator],
    warnings: warnings.map(w => dicts.warning[w]),
    seasons: hydrateSeasons(seasons)
});

const allSeasons = [
    [0],
    [1, 2],
    [3, 4],
    [5],
    [6],
    [7]
];
const hydrateSeasons = (seasonsMap) => {
    const seasons = [];
    for (let i = 0; i < allSeasons.length; i++) {
        if (seasonsMap & (1 << i))
            seasons.push(...allSeasons[i]);
    }
    return seasons;
};
