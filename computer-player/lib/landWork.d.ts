import City from '@civ-clone/core-city/City';
import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
import { TerrainJobValue } from '@civ-clone/base-strategy-terrain-work/lib/Unit/terrainWork';
import Tile from '@civ-clone/core-world/Tile';
export type LandGame = Pick<Game, 'cities' | 'clients' | 'landMasses' | 'playerGovernments' | 'playerResearch' | 'terrainFeatures' | 'tileImprovements' | 'turn' | 'units' | 'workedTiles'>;
/** What is on a tile. */
export interface Works {
    irrigated: boolean;
    mined: boolean;
    road: boolean;
    railroad: boolean;
}
type Amounts = [food: number, shields: number, commerce: number];
/** What a point of food, a shield and a point of commerce are worth to a city. */
export type Weights = [food: number, shields: number, commerce: number];
/** What a road to a resource is worth besides: the cities joined to it have it. */
export declare const RESOURCE_ROAD = 4;
/** What improving a tile no citizen works yet is worth, against one that is worked. */
export declare const UNWORKED = 0.5;
export declare const worksOn: (tile: Tile, { tileImprovements }: Pick<Game, "tileImprovements">) => Works;
/** What `tile` would make for `player` with `works` on it, by the same tables as `world/Rules/Tile/yield`. */
export declare const wouldMake: (tile: Tile, player: Player, works: Works, game: Pick<Game, "playerGovernments" | "terrainFeatures">) => Amounts;
/** What `city` is short of: food while it hardly grows, and shields while it hardly builds. */
export declare const weightsOf: (city: City) => Weights;
export declare const worth: (made: Amounts, weights: Weights) => number;
/** The land work worth doing, for one game. What a city is short of is worked out once a turn. */
export declare class LandWork {
    #private;
    constructor(game: LandGame);
    /** The city of `player`'s that works `tile`, or else the nearest that could, and whether it is worked. */
    private cityFor;
    private forgetLastTurn;
    private weights;
    /**
     * What irrigating or mining `tile` adds to what it makes, by what its city is short of: 0 where nothing, or where it
     *  can't be done, for want of water or for a structure in the way.
     */
    gain(tile: Tile, player: Player, kind: 'irrigated' | 'mined'): number;
    /** What a road adds to `tile`: what trade its citizens make with one, and more where it joins a resource to the cities. */
    private roadGain;
    /** What clearing pollution or a crater gives `tile` back: one of each thing it would make any of. */
    private cleaningGain;
    private isDeposit;
    /** The jobs on `tile` that the shared computer players, who know Civ1's land, don't see for themselves. */
    jobs(tile: Tile, player: Player): TerrainJobValue[];
    /**
     * Whether a tile `city`'s citizens work wants a mine or water, and nobody is there to see to it: not one across the
     *  water, which nobody can walk to.
     */
    private isWaiting;
    /**
     * Whether a route may be built on `tile` yet: the shared computer players, by Civ1's few turns for one, would have every
     *  tile a city can reach joined up before the ones it works were any use. A person's Workers on Automate may, as one
     *  with nothing it may do is handed back.
     */
    private allowsRoute;
    /**
     * Whether a worker may do `job` on `tile` of its own accord: anything but water or a mine the tile has no use for, or a
     *  route before the land in use is seen to.
     */
    allows(tile: Tile, player: Player, job: string): boolean;
}
export default LandWork;
