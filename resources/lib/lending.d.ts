import Game from '@civ-clone/core-game/Game';
import { Lending } from '@civ-clone/base-deal-term-resource/lendingRules';
/**
 * What civilizations lend each other: a source each of luxuries and strategic resources, their last too, while trade can
 *  go between their capitals and they aren't at war. What is borrowed can't be lent on, and nobody is lent what they couldn't make out.
 */
export declare const lending: (game: Game) => Lending;
export default lending;
