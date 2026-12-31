import Captured from '@civ-clone/core-city/Rules/Captured';
import DeclaredWar from '@civ-clone/base-diplomacy/Rules/DeclaredWar';
import Defeated from '@civ-clone/core-unit/Rules/Defeated';
import { Game } from '@civ-clone/core-game';
import PlayerDefeated from '@civ-clone/core-player/Rules/Defeated';
/** What happens in a war, counted. Only a person's people grow weary of one, and never of the barbarians. */
export declare const getRules: (
  game: Game
) => (Captured | DeclaredWar | Defeated | PlayerDefeated)[];
export default getRules;
