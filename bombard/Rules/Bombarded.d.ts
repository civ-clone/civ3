import Bombard from '../Bombard';
import Rule from '@civ-clone/core-rule/Rule';
import Tile from '@civ-clone/core-world/Tile';
import Unit from '@civ-clone/core-unit/Unit';
/** Run as a unit bombards a tile: what its shots do. */
export declare class Bombarded extends Rule<[
    unit: Unit,
    tile: Tile,
    action: Bombard
], void> {
}
export default Bombarded;
