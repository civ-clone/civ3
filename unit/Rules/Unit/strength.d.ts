import { BuildingsGame } from '../../../city-improvement/lib/buildings';
import { Game } from '@civ-clone/core-game';
import Strength from '@civ-clone/core-unit/Rules/Strength';
import Terrain from '@civ-clone/core-terrain/Terrain';
import Unit from '@civ-clone/core-unit/Unit';
export type StrengthGame = BuildingsGame &
  Pick<
    Game,
    | 'cityGrowth'
    | 'extension'
    | 'terrainFeatures'
    | 'tileImprovements'
    | 'unitImprovements'
  >;
/** What a fortified unit, one in a Fortress and one attacked over a river add to their defence, in percent. */
export declare const FORTIFIED = 25;
export declare const FORTRESS = 50;
/** What a Barricade adds instead of its Fortress. */
export declare const BARRICADE = 100;
export declare const RIVER = 25;
/** The largest a town grows, and a city, before it is a city and a metropolis. */
export declare const TOWN_SIZE = 6;
export declare const CITY_SIZE = 12;
/** What a city and a metropolis add to the defence of the land units in them, in percent. A town adds nothing. */
export declare const CITY = 50;
export declare const METROPOLIS = 100;
/** Each terrain that helps its defender, with what the defence is multiplied by there. */
export declare const terrainDefence: [typeof Terrain, number][];
/**
 * What adds to `defender`'s defence where it stands, each in percent under the name of what gives it. They are added
 *  together, never multiplied. A river counts when the attack comes from a tile without one, as rivers here run over
 *  tiles and not between them. With no `attacker`, for showing what the unit has, neither it nor what only stops ships
 *  counts.
 */
export declare const defenceBonuses: (
  defender: Unit,
  attacker: Unit | null,
  game: StrengthGame
) => [name: string, percent: number][];
export declare const getRules: (game: StrengthGame) => Strength[];
export default getRules;
