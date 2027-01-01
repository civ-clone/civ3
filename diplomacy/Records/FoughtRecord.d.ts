import Player from '@civ-clone/core-player/Player';
import RelationRecord from '@civ-clone/core-diplomacy/Records/RelationRecord';
import RuleRegistry from '@civ-clone/core-rule/RuleRegistry';
import Turn from '@civ-clone/core-turn-based-game/Turn';
export declare class FoughtRecord extends RelationRecord {
    constructor(fighter: Player, foe: Player, ...args: (RuleRegistry | Turn)[]);
    fighter(): Player;
    foe(): Player;
    value(): number;
}
export default FoughtRecord;
