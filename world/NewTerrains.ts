import { Land } from '@civ-clone/core-terrain/Types';
import { Water } from '@civ-clone/core-terrain/Types/Water';

// The terrains Civilization III has that neither Civilization nor Civilization II does.

/** Water beside the land. */
export class Coast extends Water {}

/** Water a little way out, between the Coast and the Ocean. */
export class Sea extends Water {}

/** Desert beside a river. */
export class FloodPlain extends Land {}

/** A mountain that may erupt. A city disaster has the name too, so it saves under one of its own. */
export class Volcano extends Land {
  static readonly type: string = 'VolcanoTerrain';
}
