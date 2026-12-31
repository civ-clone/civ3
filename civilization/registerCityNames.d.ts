import { CityNameRegistry } from '@civ-clone/core-civilization/CityNameRegistry';
/** Names for anybody's cities, once a civilization has used its own. None is on a civilization's own list. */
export declare const spareNames: string[];
/**
 * City names for the civilizations whose packages register none, the first of each its capital, and names for anybody.
 *  A name two civilizations have goes to the one it belongs to (`cityNameMoves`): Babylon's list has Sumer's cities.
 */
export declare const registerCityNames: (
  cityNameRegistry?: CityNameRegistry
) => void;
export default registerCityNames;
