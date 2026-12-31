import Reconnaissance from '../Reconnaissance';
import Rule from '@civ-clone/core-rule/Rule';
import Tile from '@civ-clone/core-world/Tile';
import Unit from '@civ-clone/core-unit/Unit';
/** Run as an aircraft flies over a tile to look at it: what it finds. */
export declare class Reconnoitred extends Rule<[
    unit: Unit,
    tile: Tile,
    action: Reconnaissance
], void> {
}
export default Reconnoitred;
