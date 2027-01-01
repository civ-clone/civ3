"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = exports.MOBILISATION = void 0;
const CityTileYield_1 = require("@civ-clone/core-city/Rules/CityTileYield");
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const Priorities_1 = require("@civ-clone/core-rule/Priorities");
const Production_1 = require("@civ-clone/base-terrain-yield-production/Production");
const military_1 = require("../../lib/military");
const mobilise_1 = require("../../lib/mobilise");
const makesOneMore_1 = require("../../../world/lib/makesOneMore");
/** What gives a tile the extra shield. */
exports.MOBILISATION = 'Mobilisation';
/** In a mobilised civilization's city, while it builds a unit that fights, each tile that makes a shield makes one more. */
const getRules = (game) => [
    new CityTileYield_1.default('civ3-mobilisation:city/tile-yield/fighting-units', new Priorities_1.High(), new Criterion_1.default((city) => (0, mobilise_1.isMobilised)(city.player(), game)), new Criterion_1.default((city) => {
        var _a;
        const building = (_a = game.cityBuilds.getByCity(city)) === null || _a === void 0 ? void 0 : _a.building();
        return building != null && (0, military_1.isFightingUnit)(building.item());
    }), new Effect_1.default((city, tile, yields) => (0, makesOneMore_1.makesOneMore)(Production_1.default, exports.MOBILISATION, yields, game.playerGovernments.getByPlayer(city.player())))),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=tile-yield.js.map