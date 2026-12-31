import City from '@civ-clone/core-city/City';
import { Game } from '@civ-clone/core-game';
import Unit from '@civ-clone/core-unit/Unit';
/** How likely each tile that breeds disease is to bring it, each turn it is worked. */
export declare const DISEASE_CHANCE = 0.005;
/** It strikes two turns running, so that many people are lost, while the city has them to spare. Ours takes both at once. */
export declare const DISEASE_VICTIMS = 2;
/** How likely each unit dug in on such land is to be lost to it each turn. No source has the number: it is mine. */
export declare const UNIT_DISEASE_CHANCE = 0.005;
/** The units that could fall ill where they are dug in, outside any city. */
export declare const restingUnwell: (
  game: Pick<Game, 'cities' | 'playerResearch' | 'unitImprovements' | 'units'>
) => Unit[];
/** How likely `city` is to fall ill this turn, by the land its people work. */
export declare const diseaseChance: (
  city: City,
  game: Pick<Game, 'playerResearch' | 'workedTiles'>
) => number;
/** What `city`'s disease does, if it has one to spare: takes its people, but never the last. Returns how many. */
export declare const infect: (
  city: City,
  { cityGrowth }: Pick<Game, 'cityGrowth'>
) => number;
