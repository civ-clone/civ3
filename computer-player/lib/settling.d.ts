import City from '@civ-clone/core-city/City';
import { CitySiteWorth } from '@civ-clone/base-strategy-ai/Rules/CitySite';
import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
import Tile from '@civ-clone/core-world/Tile';
export type SettlingGame = Pick<
  Game,
  | 'cities'
  | 'cityBuilds'
  | 'cityGrowth'
  | 'difficulty'
  | 'rules'
  | 'terrainFeatures'
  | 'units'
>;
/** Nearer than this to any city, nobody settles. */
export declare const CITY_DISTANCE = 3;
/** What a site's tiles come to, at the least: about eight good ones. */
export declare const ENOUGH = 70;
/** What fresh water adds to a site, without which a town needs an Aqueduct to grow past 6. */
export declare const FRESH_WATER = 15;
/** A tile that another city could work already is worth this much of what it would be. */
export declare const SHARED = 0.4;
/** How large a city is before Settlers can leave it, as they take two citizens with them. */
export declare const SETTLING_SIZE = 3;
/** Whether `city` has the people for Settlers, or will have by the time they are built. */
export declare const mayMakeSettlers: (
  city: City,
  game: Pick<Game, 'cityGrowth'>
) => boolean;
/** How many workers a computer player keeps for each of its cities. */
export declare const WORKERS_PER_CITY = 1.5;
/** Where and how fast the computer players settle, for one game. */
export declare class Settling {
  #private;
  constructor(game: SettlingGame);
  private tileWorth;
  private areaOf;
  /** How good a place `tile` is for a city of `player`'s, or `null` for one no city should be. */
  site(player: Player, tile: Tile): CitySiteWorth | null;
  /** Whether `player` has fewer cities than the size of the world and the level allow for. */
  private roomToGrow;
  /** Workers for each city, and one more for the next. */
  workersWanted(player: Player): number;
  /** Whether `city` builds Settlers before anything else: large enough, with few enough of them about already. */
  settlersFirst(city: City): boolean;
}
export default Settling;
