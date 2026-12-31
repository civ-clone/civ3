import Captured from '@civ-clone/core-city/Rules/Captured';
import DeclaredWar from '@civ-clone/base-diplomacy/Rules/DeclaredWar';
import Defeated from '@civ-clone/core-unit/Rules/Defeated';
import { Game } from '@civ-clone/core-game';
import PlayerDefeated from '@civ-clone/core-player/Rules/Defeated';
import Pillaged from '@civ-clone/core-tile-improvement/Rules/Pillaged';
import Struck from '../../../bombard/Rules/Struck';
import Taken from '../../../unit/Rules/Unit/Taken';
/** What happens in a war, counted. Only a person's people grow weary of one, and never of the barbarians. */
export declare const getRules: (
  game: Game
) => (
  | Captured
  | DeclaredWar
  | Defeated
  | Pillaged
  | PlayerDefeated
  | Struck
  | Taken
)[];
export default getRules;
