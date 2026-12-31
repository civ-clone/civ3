import AgreementEnded from '@civ-clone/core-agreement/Rules/AgreementEnded';
import Defeated from '@civ-clone/core-player/Rules/Defeated';
import MayNegotiate from '@civ-clone/library-diplomacy/Rules/Player/MayNegotiate';
import BattleFought from '@civ-clone/base-unit-action-attack/Rules/BattleFought';
import Bombarded from '../../bombard/Rules/Bombarded';
import Lost from '@civ-clone/core-city/Rules/Lost';
import Created from '@civ-clone/core-diplomacy/Rules/Interaction/Created';
import Game from '@civ-clone/core-game/Game';
import Retreated from '@civ-clone/base-unit-action-attack/Rules/Retreated';
import Taken from '../../unit/Rules/Unit/Taken';
/** What brings in whoever has a mutual protection pact with somebody: any attack on them at home (`lib/protection`). */
export declare const getRules: (
  game: Game
) => (
  | AgreementEnded
  | BattleFought
  | Bombarded
  | Created
  | Defeated
  | Lost
  | MayNegotiate
  | Retreated
  | Taken
)[];
export default getRules;
