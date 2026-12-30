import { Requirement, Target } from '@civ-clone/core-requirement/Requirement';
import City from '@civ-clone/core-city/City';
import { Deriver } from '@civ-clone/core-requirement/RequirementRegistry';
import { Game } from '@civ-clone/core-game';
type Has = (city: City, target: Target, range: Requirement['range']) => boolean;
/**
 * Whether a city has `target`, whatever sort of thing it is: an advance its player knows; a building it has; or a
 *  resource it is joined to, or, for an entry whose range is the tile, one lying within the tiles it can work.
 */
export declare const cityHas: (game: Game) => Has;
/**
 * What makes the rule each entry is played by, for units, buildings and Wonders alike: a city may build the entry's
 *  subject only while it has what the entry `requires`, and only until it has what the entry is `obsoletedBy`. Any other
 *  relation only describes, so makes none. A barbarian city has no advances to be asked for.
 */
export declare const deriveBuildRules: (game: Game) => Deriver;
export default deriveBuildRules;
