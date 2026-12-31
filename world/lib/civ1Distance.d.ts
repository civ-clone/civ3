import Tile from '@civ-clone/core-world/Tile';
/** The longer axis plus half the shorter, rounded down. */
export declare const longerPlusHalfShorter: ([longer, shorter]: [
  number,
  number
]) => number;
/** How many steps apart two tiles are along each axis, the longer first, or `null` on a grid without two. */
export declare const stepsBetween: (
  from: Tile,
  to: Tile
) => [longer: number, shorter: number] | null;
export declare const civ1Distance: (from: Tile, to: Tile) => number;
export default civ1Distance;
