"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const Effect_1 = require("@civ-clone/core-rule/Effect");
const TurnStart_1 = require("@civ-clone/core-player/Rules/TurnStart");
const CityStrain_1 = require("../../CityStrain");
/** Each turn, those spent and drafted are a turn nearer to being forgotten. */
const getRules = (game) => [
    new TurnStart_1.default('civ3-city-orders:player/turn-start/strain', new Effect_1.default((player) => {
        const strains = game.extension(CityStrain_1.cityStrains);
        strains
            .filter((strain) => strain.city().player() === player)
            .forEach((strain) => {
            strain.pass();
            if (strain.hurried() + strain.drafted() === 0) {
                strains.unregister(strain);
            }
        });
    })),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=turn-start.js.map