import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
import Tile from '@civ-clone/core-world/Tile';
/** Destroys what `player` has based on `tile`, which can be used no more, but for what a city there has room for. */
export declare const groundAircraft: (
  player: Player,
  tile: Tile,
  { cities, units }: Pick<Game, 'cities' | 'units'>
) => void;
export default groundAircraft;
