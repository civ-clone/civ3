"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const barbarianPlayer_1 = require("../../lib/barbarianPlayer");
const Barbarians_1 = require("@civ-clone/base-goody-hut-barbarians/Rules/Barbarians");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const villageTable_1 = require("../../../goody-hut/villageTable");
const Units_1 = require("../../../unit/Units");
const spawnUnits_1 = require("../../lib/spawnUnits");
/** The barbarians a village holds, each on empty land beside it. */
const getRules = (game) => [
    new Barbarians_1.default('civ3-barbarians:goody-hut/barbarians/village', new Effect_1.default((goodyHut) => {
        const tiles = goodyHut
            .tile()
            .getNeighbours()
            .filter((tile) => tile.isLand() &&
            game.cities.getByTile(tile) === null &&
            game.units.getByTile(tile).length === 0)
            .slice(0, villageTable_1.VILLAGE_BARBARIANS);
        if (tiles.length === 0) {
            return;
        }
        const player = (0, barbarianPlayer_1.default)(game, goodyHut.tile().map());
        tiles.forEach((tile) => {
            (0, spawnUnits_1.default)(player, tile, [Units_1.Warrior], game.rules);
        });
    })),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=barbarians.js.map