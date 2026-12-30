import Captured from '@civ-clone/core-city/Rules/Captured';
import { Game } from '@civ-clone/core-game';
import Transferred from '@civ-clone/core-city/Rules/Transferred';
/** A city that changes hands starts neither in disorder nor celebrating for its new owner, who is told of neither ending. */
export declare const getRules: ({
  pendingEffects,
}: Pick<Game, 'pendingEffects'>) => (Captured | Transferred)[];
export default getRules;
