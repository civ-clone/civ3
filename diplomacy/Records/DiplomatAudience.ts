import Interaction from '@civ-clone/core-diplomacy/Interaction';
import Negotiation from '@civ-clone/core-diplomacy/Negotiation';
import Player from '@civ-clone/core-player/Player';
import RuleRegistry from '@civ-clone/core-rule/RuleRegistry';
import Turn from '@civ-clone/core-turn-based-game/Turn';

export class DiplomatAudience extends Interaction {
  private _negotiation: Negotiation;

  constructor(
    host: Player,
    asker: Player,
    negotiation: Negotiation,
    ...args: (RuleRegistry | Turn)[]
  ) {
    super(host, asker, ...args);

    this._negotiation = negotiation;

    this.addKey('negotiation');
  }

  negotiation(): Negotiation {
    return this._negotiation;
  }
}

export default DiplomatAudience;
