import Tile from '@civ-clone/core-world/Tile';

/** The longer axis plus half the shorter, rounded down. */
export const longerPlusHalfShorter = ([longer, shorter]: [
  number,
  number
]): number => longer + Math.floor(shorter / 2);

/** How many steps apart two tiles are along each axis, the longer first, or `null` on a grid without two. */
export const stepsBetween = (
  from: Tile,
  to: Tile
): [longer: number, shorter: number] | null => {
  const map = from.map(),
    topology = typeof map.topology === 'function' ? map.topology() : null,
    inOrder = (dx: number, dy: number): [number, number] => [
      Math.max(dx, dy),
      Math.min(dx, dy),
    ];

  if (topology && typeof topology.logicalDelta === 'function') {
    const delta = topology.logicalDelta(from.x(), from.y(), to.x(), to.y());

    return delta ? inOrder(Math.abs(delta[0]), Math.abs(delta[1])) : null;
  }

  const width = map.width(),
    height = map.height(),
    directX = Math.abs(from.x() - to.x()),
    directY = Math.abs(from.y() - to.y());

  return inOrder(
    Math.min(directX, width - directX),
    Math.min(directY, height - directY)
  );
};

export const civ1Distance = (from: Tile, to: Tile): number => {
  const steps = stepsBetween(from, to);

  return steps === null
    ? from.map().topology().distance(from.x(), from.y(), to.x(), to.y())
    : longerPlusHalfShorter(steps);
};

export default civ1Distance;
