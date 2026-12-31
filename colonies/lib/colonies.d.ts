import Colony from '../Colony';
import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
import Tile from '@civ-clone/core-world/Tile';
/** The colony on `tile`, whoever has it. */
export declare const colonyOn: (
  tile: Tile,
  { tileImprovements }: Pick<Game, 'tileImprovements'>
) => Colony | null;
export declare const worthAColony: (
  tile: Tile,
  game: Pick<Game, 'terrainFeatures'>
) => boolean;
/** Whether `player` could have a colony on `tile`: a luxury or a strategic resource they know of, in nobody's land. */
export declare const maySettle: (
  player: Player,
  tile: Tile,
  game: Pick<
    Game,
    'cities' | 'playerResearch' | 'terrainFeatures' | 'tileImprovements'
  >
) => boolean;
