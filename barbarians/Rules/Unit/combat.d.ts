import { Game } from '@civ-clone/core-game';
import Strength from '@civ-clone/core-unit/Rules/Strength';
/** A person's units fight barbarians the better the easier the level. */
export declare const getRules: ({
  clients,
  difficulty,
}: Pick<Game, 'clients' | 'difficulty'>) => Strength[];
export default getRules;
