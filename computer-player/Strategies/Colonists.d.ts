import Errands, { Errand } from '../lib/Errands';
import LandMass from '@civ-clone/core-world/LandMass';
import Player from '@civ-clone/core-player/Player';
import Tile from '@civ-clone/core-world/Tile';
import Unit from '@civ-clone/core-unit/Unit';
/** Nobody sends workers away for good with fewer cities than this. */
export declare const CITIES_FOR_COLONIES = 3;
/** How far from a player's cities a colony may be: any nearer and their borders reach it in time, any farther is a long road. */
export declare const NEAREST = 3;
export declare const FARTHEST = 8;
/** Whether they are joining the road up behind them. */
interface ColonyErrand extends Errand {
    back?: boolean;
}
/**
 * How a computer player gets what lies in nobody's land: one of its workers lays a road to a luxury or a strategic resource it
 *  hasn't got, and settles there once the road joins it to the capital.
 */
export declare class Colonists extends Errands<ColonyErrand> {
    protected kind(): 'colony';
    /** The last of them has the land to work. */
    protected kept(): number;
    protected isWorthwhile(player: Player, site: Tile): boolean;
    /** The best of what `workers`' player knows of and lacks on `land`: what it would be worth to them, for how far it is. */
    protected sitesFor(workers: Unit, land: LandMass): Tile[];
    private hasColonyOn;
    /** The cities on `land` that a road would join a colony of `player`'s to: those joined to the capital, by whatever way. */
    private homesOf;
    /** Does the next thing towards a colony, and says whether there was one to do. */
    protected follow(errand: ColonyErrand): boolean;
    /** Has `workers` go to `to`, and lay a road on every tile of the way that has none. */
    private layTo;
}
export default Colonists;
