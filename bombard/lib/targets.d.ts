import { Game } from '@civ-clone/core-game';
import City from '@civ-clone/core-city/City';
import CityImprovement from '@civ-clone/core-city-improvement/CityImprovement';
import Tile from '@civ-clone/core-world/Tile';
import TileImprovement from '@civ-clone/core-tile-improvement/TileImprovement';
import Unit from '@civ-clone/core-unit/Unit';
/** What a citizen, a building and a tile improvement stand up to bombardment with. */
export declare const CITIZEN = 16;
export declare const BUILDING = 16;
export declare const IMPROVEMENT = 16;
/** Something on a tile that a shot could hit, and what it stands up to it with. */
export type Target =
  | {
      kind: 'unit';
      unit: Unit;
      defence: number;
    }
  | {
      kind: 'citizen';
      city: City;
      defence: number;
    }
  | {
      kind: 'building';
      building: CityImprovement;
      defence: number;
    }
  | {
      kind: 'improvement';
      improvement: TileImprovement;
      defence: number;
    };
/** How likely a shot of `strength` is to hit what stands up to it with `defence`. */
export declare const hitChance: (strength: number, defence: number) => number;
/** Whether `by` can take the last hit point of `target`. */
export declare const isLethal: (by: Unit, target: Unit) => boolean;
/** Whether a shot from `by` can hurt `target`, which one with a hit point left is spared from most. */
export declare const canHurt: (
  by: Unit,
  target: Unit,
  inCity: boolean
) => boolean;
/**
 * What `target` stands up to `by`'s shots with: its defence with all that helps it, but that a city's own works against
 *  bombardment count for a number of their own rather than for the percentage they add to a battle.
 */
export declare const defenceAgainst: (
  by: Unit,
  target: Unit,
  game: Game
) => number;
/** What a shot at `city` can hit, but for units: its buildings, and its people while it has more than one. */
export declare const buildingsAndPeople: (
  city: City,
  {
    cityGrowth,
    cityImprovements,
  }: Pick<Game, 'cityGrowth' | 'cityImprovements'>
) => Target[][];
/**
 * The kinds of target a shot from `unit` at `tile` is aimed at, one of them picked evenly. None when nothing is left, or
 *  nothing its player sees: not a submarine they haven't found.
 */
export declare const targetsOn: (
  unit: Unit,
  tile: Tile,
  game: Game
) => Target[][];
/** Whether `tile` is near enough for `unit` to bombard. */
export declare const inRange: (unit: Unit, tile: Tile) => boolean;
/** The tiles `unit` could bombard now: those in reach its player can see, with something there to hit. */
export declare const bombardTargets: (unit: Unit, game: Game) => Tile[];
