import World from '@civ-clone/core-world/World';

/** What the size of the world sets, from the rules file's world sizes. */
export type WorldSize = {
  /** How many tiles a world of this size has. */
  tiles: number;
  /** How many civilizations it is meant for. */
  civilizations: number;
  /** How many cities a player may have before corruption grows quickly. */
  optimalCities: number;
  /** What an advance's cost is multiplied by, in tenths. */
  techRate: number;
  /** How far apart, in tiles, civilizations start. */
  startDistance: number;
};

const size = (
  tiles: number,
  civilizations: number,
  optimalCities: number,
  techRate: number,
  startDistance: number
): WorldSize => ({
  tiles,
  civilizations,
  optimalCities,
  techRate,
  startDistance,
});

/** Tiny, Small, Standard, Large and Huge. */
export const worldSizes: WorldSize[] = [
  size(1800, 4, 14, 160, 11),
  size(3200, 6, 17, 200, 11),
  size(5000, 8, 20, 240, 12),
  size(8450, 12, 28, 320, 18),
  size(12800, 16, 36, 400, 24),
];

const standard = worldSizes[2];

/** The size nearest a world of `tiles` tiles, by the ratio between them, as a world here can be any size. */
export const nearestSize = (tiles: number): WorldSize =>
  worldSizes.reduce(
    (nearest, candidate) =>
      Math.abs(Math.log(candidate.tiles / tiles)) <
      Math.abs(Math.log(nearest.tiles / tiles))
        ? candidate
        : nearest,
    standard
  );

/** The size `world` plays as, and Standard with no world yet. */
export const worldSizeOf = (
  world: Pick<World, 'width' | 'height'> | null
): WorldSize =>
  world === null ? standard : nearestSize(world.width() * world.height());

export default worldSizeOf;
