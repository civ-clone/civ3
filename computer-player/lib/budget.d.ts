import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
import Unit from '@civ-clone/core-unit/Unit';
/** What a computer player's units may cost it a turn, in gold for each of its citizens: about a fifth of its trade. */
export declare const FOR_UNITS = 0.2;
/** How many times that it goes to while it has a war on. */
export declare const AT_WAR = 2;
/** How much more `player`'s units cost than it can well afford, in gold a turn: nothing or less where it could keep more. */
export declare const overBudget: (
  player: Player,
  game: Pick<
    Game,
    | 'cities'
    | 'cityGrowth'
    | 'clients'
    | 'difficulty'
    | 'extension'
    | 'interactions'
    | 'playerGovernments'
    | 'players'
    | 'units'
  >
) => number;
/** Whether `UnitType` is made to fight, on land. */
export declare const isFighterType: (UnitType: unknown) => boolean;
/** Whether `UnitType` is made to fight or fire, by land, sea or air, and not only to carry others. */
export declare const isForWar: (UnitType: unknown) => boolean;
/**
 * The units in `player`'s cities it could do without, none of them aboard a ship or a ship with anybody aboard, those there's better than first and then the cheapest: no city is left
 *  short of guards, and while there's a war on whoever attacks better than they defend stays.
 */
export declare const spareUnits: (player: Player, game: Game) => Unit[];
