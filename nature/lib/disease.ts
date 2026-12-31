import City from '@civ-clone/core-city/City';
import { FloodPlain, Jungle, Swamp } from '../../world/Terrains';
import { Game } from '@civ-clone/core-game';
import { Sanitation } from '../../science/Advances';
import Terrain from '@civ-clone/core-terrain/Terrain';

/** How likely each tile that breeds disease is to bring it, each turn it is worked. */
export const DISEASE_CHANCE = 0.005;

/** It strikes two turns running, so that many people are lost, while the city has them to spare. Ours takes both at once. */
export const DISEASE_VICTIMS = 2;

const breeding: (typeof Terrain)[] = [FloodPlain, Jungle, Swamp];

/** How likely `city` is to fall ill this turn, by the land its people work. Sanitation makes Flood Plains safe. */
export const diseaseChance = (
  city: City,
  { playerResearch, workedTiles }: Pick<Game, 'playerResearch' | 'workedTiles'>
): number => {
  const safe = playerResearch.getByPlayer(city.player()).completed(Sanitation)
    ? FloodPlain
    : null;

  return (
    DISEASE_CHANCE *
    workedTiles
      .getTilesByCity(city)
      .entries()
      .filter((tile) =>
        breeding.some(
          (TerrainType) =>
            TerrainType !== safe && tile.terrain() instanceof TerrainType
        )
      ).length
  );
};

/** What `city`'s disease does, if it has one to spare: takes its people, but never the last. Returns how many. */
export const infect = (
  city: City,
  { cityGrowth }: Pick<Game, 'cityGrowth'>
): number => {
  const growth = cityGrowth.getByCity(city),
    lost = Math.min(DISEASE_VICTIMS, growth.size() - 1);

  for (let i = 0; i < lost; i++) {
    growth.shrink();
  }

  return Math.max(0, lost);
};
