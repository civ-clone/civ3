import { BarbarianPlayerGame } from '../../lib/barbarianPlayer';
import { Game } from '@civ-clone/core-game';
import Start from '@civ-clone/core-turn-based-game/Rules/Start';
import Tile from '@civ-clone/core-world/Tile';
import Unit from '@civ-clone/core-unit/Unit';
import World from '@civ-clone/core-world/World';
export type CampsGame = BarbarianPlayerGame &
  Pick<
    Game,
    | 'cities'
    | 'extension'
    | 'goodyHuts'
    | 'playerResearch'
    | 'tileImprovements'
    | 'units'
  >;
/** How likely a camp is to appear each turn for each 1,000 tiles of land, and each camp to send somebody out. */
export declare const CAMP_CHANCE = 0.08;
export declare const PARTY_CHANCE = 0.1;
/** The most camps there are, for each 1,000 tiles of land. */
export declare const CAMPS_PER_THOUSAND = 12;
/** The first turn there are any. */
export declare const FIRST_CAMP_TURN = 10;
/** Nearer than this to a city or to another camp, nobody settles. */
export declare const CAMP_DISTANCE = 4;
/** How many horsemen each camp sends when the second civilization reaches a new era. */
export declare const UPRISING = 8;
/** Where a camp could stand. */
export declare const campSites: (world: World, game: CampsGame) => Tile[];
/** Who comes out of a camp. */
export declare const raider: (game: CampsGame) => typeof Unit;
/**
 * Barbarians live in camps on land nobody watches. Each turn another camp may appear, with somebody in it, and each camp
 *  may send somebody out; and all of them do, on horseback, when the second civilization reaches a new era.
 */
export declare const getRules: (game: CampsGame) => Start[];
export default getRules;
