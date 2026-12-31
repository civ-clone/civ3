"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const Colony_1 = require("../../Colony");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const End_1 = require("@civ-clone/core-turn-based-game/Rules/End");
const Removed_1 = require("@civ-clone/core-tile-improvement/Rules/Removed");
const TileOwner_1 = require("@civ-clone/core-territory/TileOwner");
const colonies_1 = require("../../lib/colonies");
/**
 * A colony is given up once somebody's borders have reached it, as what is there is theirs, once there is nothing left to
 *  work there, or once whoever had it is out of the game.
 */
const getRules = (game) => [
    new End_1.End('civ3-colonies:turn/end/given-up', new Effect_1.default(() => game.tileImprovements
        .filter((improvement) => improvement instanceof Colony_1.default &&
        ((0, TileOwner_1.holderOf)(improvement.tile()) !== null ||
            !(0, colonies_1.worthAColony)(improvement.tile(), game) ||
            !game.players.includes(improvement.player())))
        .forEach((colony) => {
        game.rules.process(Removed_1.default, colony.tile(), colony);
        game.engine.emit('colony:given-up', colony, (0, TileOwner_1.holderOf)(colony.tile()));
    }))),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=end.js.map