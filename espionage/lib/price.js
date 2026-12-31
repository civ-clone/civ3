"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.missionPrice = void 0;
const missions_1 = require("./missions");
const civ1Distance_1 = require("../../world/lib/civ1Distance");
const currentWorld_1 = require("../../world/lib/currentWorld");
const standing_1 = require("../../culture/lib/standing");
const size_1 = require("../../city/lib/size");
const worldSize_1 = require("../../world/lib/worldSize");
const sizeOf = (city, { cityGrowth }) => cityGrowth.getByCity(city).size();
/** What each mission's own cost is multiplied by, and what is added to it. */
const counts = {
    embassy: (city, _player, game) => ({ plus: sizeOf(city, game) }),
    investigate: (city, _player, game) => ({ times: sizeOf(city, game) }),
    'steal-technology': (city, _player, game) => ({
        times: (game.playerResearch.getByPlayer(city.player()).complete().length *
            (0, worldSize_1.worldSizeOf)((0, currentWorld_1.default)(game.landMasses)).techRate) /
            100,
    }),
    'steal-map': (city) => ({
        times: (city.tile().map().width() + city.tile().map().height()) / 2,
    }),
    'plant-spy': () => ({}),
    'steal-plans': (city, _player, game) => ({
        times: game.units
            .getByPlayer(city.player())
            .filter((unit) => !unit.destroyed()).length,
    }),
    propaganda: (city, player, game) => ({
        times: sizeOf(city, game) *
            (1 +
                (0, standing_1.empireCulture)(city.player(), game) /
                    Math.max(1, (0, standing_1.empireCulture)(player, game))),
    }),
    sabotage: (city, _player, game) => ({
        times: game.cityBuilds.getByCity(city).progress().value(),
    }),
    'expose-spy': () => ({}),
};
/**
 * What a mission in `city` costs `player`, in gold: more the further it is from their nearest city, and the larger it is.
 *  As players' study of the original has it (https://civfanatics.com/?p=283), with the rules file's own costs.
 */
const missionPrice = ({ name, cost }, city, player, caution, game) => {
    const { times = 1, plus = 0 } = counts[name](city, player, game), distances = game.cities
        .getByPlayer(player)
        .filter((own) => !own.destroyed())
        .map((own) => (0, civ1Distance_1.default)(own.tile(), city.tile())), distance = distances.length > 0 ? Math.min(...distances) : 0;
    return Math.floor((distance * ((0, size_1.sizeClass)(sizeOf(city, game)) + 1) + cost * times + plus) *
        ((0, missions_1.missionEntry)(name).risky ? missions_1.cautionPrice[caution] : 1));
};
exports.missionPrice = missionPrice;
exports.default = exports.missionPrice;
//# sourceMappingURL=price.js.map