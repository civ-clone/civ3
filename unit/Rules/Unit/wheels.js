"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const TileImprovements_1 = require("../../../world/TileImprovements");
const CanEnter_1 = require("@civ-clone/core-unit/Rules/CanEnter");
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const terrainTable_1 = require("../../../world/terrainTable");
const unitTable_1 = require("../../unitTable");
/** What goes on wheels keeps off mountains, jungle, marsh and volcanoes, but for by road. */
const getRules = ({ cities, tileImprovements, }) => [
    new CanEnter_1.default('civ3-unit:unit/can-enter/wheels', new Criterion_1.default((unit) => { var _a, _b, _c; return (_c = (_b = (_a = (0, unitTable_1.unitEntry)(unit)) === null || _a === void 0 ? void 0 : _a.abilities) === null || _b === void 0 ? void 0 : _b.includes('wheeled')) !== null && _c !== void 0 ? _c : false; }), new Effect_1.default((unit, to) => {
        var _a;
        return !((_a = (0, terrainTable_1.terrainEntry)(to.terrain())) === null || _a === void 0 ? void 0 : _a.noWheels) ||
            cities.getByTile(to) !== null ||
            tileImprovements
                .getByTile(to)
                .some((improvement) => improvement instanceof TileImprovements_1.Road || improvement instanceof TileImprovements_1.Railroad);
    })),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=wheels.js.map