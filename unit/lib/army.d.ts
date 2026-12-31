import { Member } from '../ArmyMembers';
import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
import Tile from '@civ-clone/core-world/Tile';
import Unit from '@civ-clone/core-unit/Unit';
/** How many an army holds, and with the Wonder that makes them larger. */
export declare const ARMY_SIZE = 3;
export declare const LARGER_ARMY_SIZE = 4;
/** How many cities each army takes. */
export declare const CITIES_AN_ARMY = 4;
/** What an army's members together add to the one that fights: this part of their sum, and with a Military Academy. */
export declare const TOGETHER = 6;
export declare const TOGETHER_TRAINED = 4;
export type ArmyGame = Pick<
  Game,
  'cityImprovements' | 'extension' | 'playerResearch'
>;
/** Who is in `army`: nobody, for any other unit. */
export declare const membersOf: (
  army: Unit,
  game: Pick<Game, 'extension'>
) => Member[];
export declare const memberHitPoints: ({ entry, rank }: Member) => number;
/** How many more `army` has room for. */
export declare const roomIn: (army: Unit, game: ArmyGame) => number;
/**
 * The strength an army fights with: that of the best of its members who has more than a hit point left, and a part of what
 *  all of them have together. Its damage falls on the best first, each down to a last hit point before the next steps in, and
 *  once all of them are there the last goes on fighting.
 */
export declare const armyStrength: (
  army: Unit,
  kind: 'attack' | 'defence',
  game: ArmyGame
) => number;
export declare const armiesOf: (
  player: Player,
  { units }: Pick<Game, 'units'>
) => Unit[];
/** Whether `player` has the cities for another army. */
export declare const mayHaveAnother: (
  player: Player,
  game: Pick<Game, 'cities' | 'units'>
) => boolean;
/** Whether `unit` is of a kind that joins armies: what fights on land. */
export declare const joinsArmies: (unit: Unit) => boolean;
/** The army of its player's, on `tile`, that `unit` would join. */
export declare const armyFor: (
  unit: Unit,
  tile: Tile,
  game: ArmyGame & Pick<Game, 'units'>
) => Unit | null;
/** Makes `unit` a member of `army`, with what damage it has. The army then goes no further this turn than it could. */
export declare const join: (
  unit: Unit,
  army: Unit,
  game: Pick<Game, 'extension' | 'unitImprovements'>
) => void;
