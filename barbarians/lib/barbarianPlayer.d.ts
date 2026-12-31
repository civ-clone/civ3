import type { BarbarianPlayerGame } from '@civ-clone/base-barbarians/lib/barbarianPlayer';
import Player from '@civ-clone/core-player/Player';
import World from '@civ-clone/core-world/World';
export type { BarbarianPlayerGame } from '@civ-clone/base-barbarians/lib/barbarianPlayer';
/**
 * The barbarian player, made at the first spawn, so that nobody takes an empty turn before the barbarians are due. It is
 *  in Anarchy, which it never leaves: no taxes, no science and no upkeep, and production as usual.
 */
export declare const barbarianPlayer: (
  game: BarbarianPlayerGame,
  world: World
) => Player;
export default barbarianPlayer;
