import { Game } from '@civ-clone/core-game';
import { SightGame } from '../../bombard/lib/sight';
import Player from '@civ-clone/core-player/Player';
import ToldToLeave from '../Records/ToldToLeave';
import Unit from '@civ-clone/core-unit/Unit';
export type TrespassGame = Pick<
  Game,
  'extension' | 'interactions' | 'rules' | 'transports' | 'units'
>;
/** Whether `player`'s units are on `holder`'s land without leave: the two know each other, aren't at war, and agreed nothing. */
export declare const needsLeave: (
  holder: Player,
  player: Player,
  game: Pick<Game, 'extension' | 'interactions'>
) => boolean;
/**
 * `player`'s units on the land or the waters of each who hasn't let them through. Those aboard go with their ship, aircraft
 *  overhead are nobody's business, nobody can say whose a Privateer is, and a submarine is found before it's spoken of.
 */
export declare const trespassersByHolder: (
  player: Player,
  game: TrespassGame
) => Map<Player, Unit[]>;
export declare const trespassersOn: (
  holder: Player,
  player: Player,
  game: TrespassGame
) => Unit[];
/** Those of them `holder` has in sight, which are all it can know of. */
export declare const trespassersSeen: (
  holder: Player,
  player: Player,
  game: TrespassGame & SightGame
) => Unit[];
/** Whether `unit`, or anybody it carries, could fight: an army by who is in it. */
export declare const isArmed: (
  unit: Unit,
  game: Pick<Game, 'transports'>
) => boolean;
export declare const toldToLeave: (
  holder: Player,
  player: Player,
  { interactions }: Pick<Game, 'interactions'>
) => ToldToLeave | null;
