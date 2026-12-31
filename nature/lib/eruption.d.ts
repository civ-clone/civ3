import { Game } from '@civ-clone/core-game';
import Tile from '@civ-clone/core-world/Tile';
import World from '@civ-clone/core-world/World';
/** How many years a volcano sleeps, taking the rules' number to be that. */
export declare const YEARS_ASLEEP = 5000;
/** How likely each tile of land around an eruption is to be laid waste. Ours: no source says how many are. */
export declare const LAID_WASTE: number;
/** How likely a volcano is to wake in `turn`, by the years that go by in it. */
export declare const eruptionChance: (turn: number) => number;
/** Buries what is around `tile`: the units, and all that was built there, under what leaves the land polluted. */
export declare const erupt: (tile: Tile, game: Game) => Tile[];
/** A turn of the world's volcanoes: those that smoke come nearer to erupting, and others may begin to. */
export declare const stirVolcanoes: (
  world: World,
  turn: number,
  game: Game
) => {
  smoking: Tile[];
  erupted: Tile[];
};
