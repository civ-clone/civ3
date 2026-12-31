"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const Structures_1 = require("../../Structures");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const End_1 = require("@civ-clone/core-turn-based-game/Rules/End");
const Advances_1 = require("../../../science/Advances");
const Removed_1 = require("@civ-clone/core-tile-improvement/Rules/Removed");
const Structure_1 = require("../../Structure");
const groundAircraft_1 = require("../../lib/groundAircraft");
const TileOwner_1 = require("@civ-clone/core-territory/TileOwner");
/**
 * A structure is lost once another civilization's borders have reached it, or once whoever had it is out of the game. An
 *  Airfield goes to that civilization instead, if it knows Flight, with nothing of its old owner's left there.
 */
const getRules = (game) => [
    new End_1.End('civ3-structures:turn/end/lost', new Effect_1.default(() => game.tileImprovements
        .filter((improvement) => improvement instanceof Structure_1.default)
        .forEach((improvement) => {
        const structure = improvement, tile = structure.tile(), holder = (0, TileOwner_1.holderOf)(tile), loser = structure.player();
        if ((holder === null || holder === loser) &&
            game.players.includes(loser)) {
            return;
        }
        if (structure instanceof Structures_1.Airfield &&
            holder !== null &&
            game.playerResearch.getByPlayer(holder).completed(Advances_1.Flight)) {
            (0, groundAircraft_1.default)(loser, tile, game);
            structure.setPlayer(holder);
            game.engine.emit('structure:taken', structure, loser);
        }
        else {
            game.rules.process(Removed_1.default, tile, structure);
            game.engine.emit('structure:lost', structure, holder);
        }
    }))),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=end.js.map