import Dependencies from '../lib/Dependencies';
import { Game } from '@civ-clone/core-game';
import MayNegotiate from '@civ-clone/library-diplomacy/Rules/Player/MayNegotiate';
import MayOpenTalks from '@civ-clone/base-diplomacy/Rules/MayOpenTalks';
import TurnStart from '@civ-clone/core-player/Rules/TurnStart';
/** When a war is too fresh to talk about, and when two computer players have had enough of one. */
export declare const getRules: (
  game: Game,
  dependencies: Dependencies
) => (MayNegotiate | MayOpenTalks | TurnStart)[];
export default getRules;
