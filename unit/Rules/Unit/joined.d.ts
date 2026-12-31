import ActionRule from '@civ-clone/core-unit/Rules/Action';
import { Game } from '@civ-clone/core-game';
import Moved from '@civ-clone/core-unit/Rules/Moved';
import { GrowthGame } from '../../../city-improvement/lib/growthLimit';
/** Workers may join a city too. Settlers are two people: `JoinCity` adds the first, and this the other, while the city has the room. */
export declare const getRules: (
  game: GrowthGame & Pick<Game, 'cities' | 'cityGrowth' | 'rules'>
) => (ActionRule | Moved)[];
export default getRules;
