"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const TileImprovements_1 = require("../../../world/TileImprovements");
const CanEnter_1 = require("@civ-clone/core-unit/Rules/CanEnter");
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const terrainTable_1 = require("../../../world/terrainTable");
const abilities_1 = require("../../lib/abilities");
/** What goes on wheels keeps off mountains, jungle, marsh and volcanoes, but for by road. */
const getRules = (game) => [
    new CanEnter_1.default('civ3-unit:unit/can-enter/wheels', new Criterion_1.default((unit) => (0, abilities_1.default)(unit, 'wheeled', game)), new Effect_1.default((unit, to) => {
        var _a;
        return !((_a = (0, terrainTable_1.terrainEntry)(to.terrain())) === null || _a === void 0 ? void 0 : _a.noWheels) ||
            game.cities.getByTile(to) !== null ||
            game.tileImprovements
                .getByTile(to)
                .some((improvement) => improvement instanceof TileImprovements_1.Road || improvement instanceof TileImprovements_1.Railroad);
    })),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=wheels.js.map