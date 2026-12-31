import Tile from '@civ-clone/core-world/Tile';

/** How many tiles there are from `from` to `to`, a diagonal step counting as one: what every range here is measured in. */
export const stepsBetween = (from: Tile, to: Tile): number =>
  from.map().topology().steps(from.x(), from.y(), to.x(), to.y());

export default stepsBetween;
