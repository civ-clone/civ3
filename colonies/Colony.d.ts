import Player from '@civ-clone/core-player/Player';
import RuleRegistry from '@civ-clone/core-rule/RuleRegistry';
import Tile from '@civ-clone/core-world/Tile';
import TileImprovement from '@civ-clone/core-tile-improvement/TileImprovement';
/** What brings its player a resource that lies in nobody's land, once a road joins it to a city of theirs. */
export declare class Colony extends TileImprovement {
    private _player;
    constructor(tile: Tile, player: Player, ruleRegistry: RuleRegistry);
    player(): Player;
}
export default Colony;
