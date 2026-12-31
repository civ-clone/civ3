import Interaction from '@civ-clone/core-diplomacy/Interaction';
import Negotiation from '@civ-clone/core-diplomacy/Negotiation';
import Player from '@civ-clone/core-player/Player';
import RuleRegistry from '@civ-clone/core-rule/RuleRegistry';
import Turn from '@civ-clone/core-turn-based-game/Turn';
export declare class DiplomatAudience extends Interaction {
  private _negotiation;
  constructor(
    host: Player,
    asker: Player,
    negotiation: Negotiation,
    ...args: (RuleRegistry | Turn)[]
  );
  negotiation(): Negotiation;
}
export default DiplomatAudience;
