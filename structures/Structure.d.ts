import Player from '@civ-clone/core-player/Player';
import RuleRegistry from '@civ-clone/core-rule/RuleRegistry';
import Tile from '@civ-clone/core-world/Tile';
import TileImprovement from '@civ-clone/core-tile-improvement/TileImprovement';
/** Something Workers put up on the land, and are used up by, that serves only the player it belongs to. */
export declare class Structure extends TileImprovement {
    private _player;
    constructor(tile: Tile, player: Player, ruleRegistry: RuleRegistry);
    player(): Player;
    setPlayer(player: Player): void;
}
export default Structure;
