import { Land } from '@civ-clone/core-terrain/Types';
import { Water } from '@civ-clone/core-terrain/Types/Water';
/** Water beside the land. */
export declare class Coast extends Water {
}
/** Water a little way out, between the Coast and the Ocean. */
export declare class Sea extends Water {
}
/** Desert beside a river. */
export declare class FloodPlain extends Land {
}
/** A mountain that may erupt. A city disaster has the name too, so it saves under one of its own. */
export declare class Volcano extends Land {
    static readonly type: string;
}
