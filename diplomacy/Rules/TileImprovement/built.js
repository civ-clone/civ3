"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const TileImprovements_1 = require("../../../world/TileImprovements");
const Built_1 = require("@civ-clone/core-tile-improvement/Rules/Built");
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const contact_1 = require("../../lib/contact");
const getRules = (dependencies) => [
    new Built_1.default('civ3-diplomacy:tile-improvement/built/contact', new Criterion_1.default((tile, improvement) => improvement instanceof TileImprovements_1.Road ||
        improvement instanceof TileImprovements_1.Railroad ||
        improvement instanceof TileImprovements_1.Fortress), new Effect_1.default((tile) => dependencies.unitRegistry
        .getByTile(tile)
        .forEach((0, contact_1.default)(dependencies).lookRound))),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=built.js.map