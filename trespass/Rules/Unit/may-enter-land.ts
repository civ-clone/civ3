import Effect from '@civ-clone/core-rule/Effect';
import MayEnterLand from '@civ-clone/base-diplomacy/Rules/MayEnterLand';
import Tile from '@civ-clone/core-world/Tile';
import Unit from '@civ-clone/core-unit/Unit';
import { holderOf } from '@civ-clone/core-territory/TileOwner';

/** Anybody may walk over a border, and breaks no peace by it. Whoever's land it is can tell them to leave. */
export const getRules = (): MayEnterLand[] => [
  new MayEnterLand(
    'civ3-trespass:unit/may-enter-land/at-peace',
    new Effect((unit: Unit, tile: Tile): boolean => holderOf(tile) !== null)
  ),
];

export default getRules;
