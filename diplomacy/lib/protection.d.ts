import Game from '@civ-clone/core-game/Game';
import Player from '@civ-clone/core-player/Player';
import Tile from '@civ-clone/core-world/Tile';
/** Everybody `player` is helping in a war with `enemy`, by a pact. */
export declare const helpedAgainst: (
  game: Game,
  player: Player,
  enemy: Player
) => Player[];
/** Whether `player` was called into a war with `enemy` by a pact, and is to stay in it for now. */
export declare const isHelpingAgainst: (
  game: Game,
  player: Player,
  enemy: Player
) => boolean;
/** Forgets what was asked under a pact between two that is over: the next one asks nothing for it. */
export declare const forgetAid: (
  game: Game,
  player: Player,
  other: Player
) => void;
/** `enemy` is defeated, so nobody can leave a war with them. */
export declare const forgetEnemy: (game: Game, enemy: Player) => void;
/**
 * Whether an attack on `victim`, at `tiles`, brings in whoever protects them: only one on their own land does. An army of
 *  theirs beaten in somebody else's is their own affair.
 */
export declare const callsForAid: (victim: Player, tiles: Tile[]) => boolean;
/**
 * `attacker` attacked `victim` at home: whoever has a mutual protection pact with `victim` goes to war with `attacker`,
 *  asked or not. It matters neither who of the two began their war, nor what `attacker` is to them: nobody is held to
 *  have broken a peace, or anything else agreed, with an attacker for it. `struck` is everybody hit by the one attack.
 */
export declare const comeToAid: (
  game: Game,
  attacker: Player,
  victim: Player,
  struck?: Player[]
) => void;
/**
 * `player` and `enemy` made peace. Where `player` was called on against them, and whoever they were helping is still at
 *  war with them, `player` has gone back on that pact. One who was helped may make peace when they like, and nobody has
 *  to go on helping them then.
 */
export declare const leaveWar: (
  game: Game,
  player: Player,
  enemy: Player
) => void;
