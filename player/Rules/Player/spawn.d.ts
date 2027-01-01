import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
import Spawn from '@civ-clone/core-player/Rules/Spawn';
import Unit from '@civ-clone/core-unit/Unit';
export type SpawnGame = Pick<
  Game,
  'clients' | 'difficulty' | 'playerResearch' | 'rules'
>;
/**
 * What a civilization starts with: Settlers, Workers and, if it is expansionist, a Scout. The computer players have more
 *  on the harder levels.
 */
export declare const startingUnits: (
  player: Player,
  { clients, difficulty }: Pick<SpawnGame, 'clients' | 'difficulty'>
) => (typeof Unit)[];
export declare const getRules: (game: SpawnGame) => Spawn[];
export default getRules;
