import Player from '@civ-clone/core-player/Player';
import RelationRecord from '@civ-clone/core-diplomacy/Records/RelationRecord';
import RuleRegistry from '@civ-clone/core-rule/RuleRegistry';
import Turn from '@civ-clone/core-turn-based-game/Turn';
/** `holder` has a spy in `host`'s capital, until it is caught or exposed. */
export declare class PlantedSpy extends RelationRecord {
    constructor(holder: Player, host: Player, ...args: (RuleRegistry | Turn)[]);
    holder(): Player;
    host(): Player;
    value(): number;
}
export default PlantedSpy;
