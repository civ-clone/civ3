import City from '@civ-clone/core-city/City';
import { Game } from '@civ-clone/core-game';
import Unit from '@civ-clone/core-unit/Unit';
/** How many citizens a city needs to draft one: more than a town has. */
export declare const SMALLEST = 7;
/** The best unit `city` could build that can be drafted: the best defender, then the best attacker. */
export declare const draftable: (
  city: City,
  { cityBuilds, playerResearch }: Pick<Game, 'cityBuilds' | 'playerResearch'>
) => typeof Unit | null;
/** What `city` would draft now, or `null`: only so many each turn, by its government, and of its owner's own people. */
export declare const canDraft: (city: City, game: Game) => typeof Unit | null;
/** One citizen becomes a conscript, which can't move this turn. */
export declare const draft: (city: City, game: Game) => Unit | null;
export default draft;
