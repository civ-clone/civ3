import { AttitudeGame } from '../lib/attitude';
import AgreementEnded from '@civ-clone/core-agreement/Rules/AgreementEnded';
import Defeated from '@civ-clone/core-unit/Rules/Defeated';
import Game from '@civ-clone/core-game/Game';
import Expired from '@civ-clone/core-diplomacy/Rules/Declaration/Expired';
import Lost from '@civ-clone/core-city/Rules/Lost';
import Resolved from '@civ-clone/core-diplomacy/Rules/Proposal/Resolved';
import TurnStart from '@civ-clone/core-player/Rules/TurnStart';
export declare const getRules: (
  game: AttitudeGame & Pick<Game, 'units'>
) => (AgreementEnded | Defeated | Expired | Lost | Resolved | TurnStart)[];
export default getRules;
