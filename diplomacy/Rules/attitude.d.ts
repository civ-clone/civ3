import { AttitudeGame } from '../lib/attitude';
import Defeated from '@civ-clone/core-unit/Rules/Defeated';
import Expired from '@civ-clone/core-diplomacy/Rules/Declaration/Expired';
import Lost from '@civ-clone/core-city/Rules/Lost';
import Resolved from '@civ-clone/core-diplomacy/Rules/Proposal/Resolved';
import TurnStart from '@civ-clone/core-player/Rules/TurnStart';
export declare const getRules: (
  game: AttitudeGame
) => (Defeated | Expired | Lost | Resolved | TurnStart)[];
export default getRules;
