import City from '@civ-clone/core-city/City';
import { FloodPlain, Jungle, Swamp } from '../../world/Terrains';
import { Game } from '@civ-clone/core-game';
import { Sanitation } from '../../science/Advances';
import { Fortified } from '../../unit/UnitImprovements';
import { Land } from '../../unit/Types';
import Player from '@civ-clone/core-player/Player';
import Terrain from '@civ-clone/core-terrain/Terrain';
import Tile from '@civ-clone/core-world/Tile';
import Unit from '@civ-clone/core-unit/Unit';

/** How likely each tile that breeds disease is to bring it, each turn it is worked. */
export const DISEASE_CHANCE = 0.005;

/** It strikes two turns running, so that many people are lost, while the city has them to spare. Ours takes both at once. */
export const DISEASE_VICTIMS = 2;

const breeding: (typeof Terrain)[] = [FloodPlain, Jungle, Swamp];

/** Whether land breeds disease for `player`: Sanitation makes Flood Plains safe. */
const isUnhealthy = (
  player: Player,
  { playerResearch }: Pick<Game, 'playerResearch'>
): ((tile: Tile) => boolean) => {
  const safe = playerResearch.getByPlayer(player).completed(Sanitation)
    ? FloodPlain
    : null;

  return (tile) =>
    breeding.some(
      (TerrainType) =>
        TerrainType !== safe && tile.terrain() instanceof TerrainType
    );
};

/** How likely each unit dug in on such land is to be lost to it each turn. No source has the number: it is mine. */
export const UNIT_DISEASE_CHANCE = 0.005;

/** The units that could fall ill where they are dug in, outside any city. */
export const restingUnwell = (
  game: Pick<Game, 'cities' | 'playerResearch' | 'unitImprovements' | 'units'>
): Unit[] =>
  game.units.filter(
    (unit) =>
      unit instanceof Land &&
      !unit.destroyed() &&
      isUnhealthy(unit.player(), game)(unit.tile()) &&
      game.cities.getByTile(unit.tile()) === null &&
      game.unitImprovements
        .getByUnit(unit)
        .some((improvement) => improvement instanceof Fortified)
  );

/** How likely `city` is to fall ill this turn, by the land its people work. */
export const diseaseChance = (
  city: City,
  game: Pick<Game, 'playerResearch' | 'workedTiles'>
): number =>
  DISEASE_CHANCE *
  game.workedTiles
    .getTilesByCity(city)
    .entries()
    .filter(isUnhealthy(city.player(), game)).length;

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
