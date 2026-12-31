import City from '@civ-clone/core-city/City';
import { Game } from '@civ-clone/core-game';
/** How likely each tile that breeds disease is to bring it, each turn it is worked. */
export declare const DISEASE_CHANCE = 0.005;
/** It strikes two turns running, so that many people are lost, while the city has them to spare. Ours takes both at once. */
export declare const DISEASE_VICTIMS = 2;
/** How likely `city` is to fall ill this turn, by the land its people work. Sanitation makes Flood Plains safe. */
export declare const diseaseChance: (
  city: City,
  { playerResearch, workedTiles }: Pick<Game, 'playerResearch' | 'workedTiles'>
) => number;
/** What `city`'s disease does, if it has one to spare: takes its people, but never the last. Returns how many. */
export declare const infect: (
  city: City,
  { cityGrowth }: Pick<Game, 'cityGrowth'>
) => number;
