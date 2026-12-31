import Errands, { Errand } from '../lib/Errands';
import LandMass from '@civ-clone/core-world/LandMass';
import Player from '@civ-clone/core-player/Player';
import PlayerAction from '@civ-clone/core-player/PlayerAction';
import Tile from '@civ-clone/core-world/Tile';
import Unit from '@civ-clone/core-unit/Unit';
/** How a computer player makes its colonies easier to hold: a Fortress where one is guarded, and then a Barricade of it. */
export declare class Barricades extends Errands {
    protected kind(): 'barricade';
    protected kept(player: Player): number;
    handles(action: PlayerAction): boolean;
    protected isWorthwhile(player: Player, site: Tile): boolean;
    protected sitesFor(workers: Unit, land: LandMass): Tile[];
    protected follow({ site, workers }: Errand): boolean;
}
export default Barricades;
