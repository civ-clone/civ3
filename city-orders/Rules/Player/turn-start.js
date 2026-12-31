"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const buy_1 = require("@civ-clone/base-treasury/lib/buy");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const Wonder_1 = require("@civ-clone/core-wonder/Wonder");
const handed_1 = require("../../lib/handed");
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
    // What a city turned to a Wonder with last turn is lost for good, and not to be taken again from what it makes.
    new TurnStart_1.default('civ3-city-orders:player/turn-start/forget-handed', new Effect_1.default((player) => game.cities
        .getByPlayer(player)
        .filter((city) => !city.destroyed())
        .map((city) => game.cityBuilds.getByCity(city))
        .filter((cityBuild) => (0, buy_1.isBuying)(cityBuild, Wonder_1.default))
        .forEach((cityBuild) => (0, handed_1.forgetHanded)(cityBuild, game)))),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=turn-start.js.map