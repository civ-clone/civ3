import { Has } from '@civ-clone/base-city-lifecycle/lib/deriveBuildRules';
import { Deriver } from '@civ-clone/core-requirement/RequirementRegistry';
import { Game } from '@civ-clone/core-game';
/** `base-city-lifecycle`'s `cityHas`, with the resources a city is joined to by this game's trade network. */
export declare const cityHas: (game: Game) => Has;
/** The rule each thing a unit, building or Wonder requires is played by. */
export declare const deriveBuildRules: (game: Game) => Deriver;
export default deriveBuildRules;
