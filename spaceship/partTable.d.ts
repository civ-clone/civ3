import Advance from '@civ-clone/core-science/Advance';
import Part from '@civ-clone/core-spaceship/Part';
import TerrainFeature from '@civ-clone/core-terrain-feature/TerrainFeature';
export interface PartEntry {
    part: typeof Part;
    cost: number;
    advance: typeof Advance;
    resources: (typeof TerrainFeature)[];
}
/** The ten parts of a spaceship, one of each, in the rules' order. */
export declare const partTable: PartEntry[];
export default partTable;
