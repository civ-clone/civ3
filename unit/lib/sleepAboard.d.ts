import BaseSleep from '@civ-clone/base-unit-action-sleep/Sleep';
import Tile from '@civ-clone/core-world/Tile';
import Unit from '@civ-clone/core-unit/Unit';
export declare const isLandUnitAtSea: (unit: Unit, tile?: Tile) => boolean;
export declare const restow: (unit: Unit) => void;
export declare class Sleep extends BaseSleep {
    perform(): void;
}
export default Sleep;
