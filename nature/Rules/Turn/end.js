"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const disease_1 = require("../../lib/disease");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const End_1 = require("@civ-clone/core-turn-based-game/Rules/End");
const currentWorld_1 = require("../../../world/lib/currentWorld");
const deposits_1 = require("../../lib/deposits");
const isBarbarian_1 = require("@civ-clone/base-civilization-barbarian/isBarbarian");
const ranOut_1 = require("../../../resources/lib/ranOut");
const eruption_1 = require("../../lib/eruption");
/** What the world does of itself, once everybody has moved. */
const getRules = (game) => [
    new End_1.End('civ3-nature:turn/end/deposits', new Effect_1.default(() => {
        const world = (0, currentWorld_1.default)(game.landMasses);
        if (world !== null) {
            (0, deposits_1.default)(world, game).forEach(([{ resource }, from, to]) => {
                (0, ranOut_1.noteRanOut)(resource, from, game);
                game.engine.emit('resource:ran-out', resource, from, to);
            });
        }
    })),
    new End_1.End('civ3-nature:turn/end/disease', new Effect_1.default(() => game.cities
        .filter((city) => !city.destroyed() && !(0, isBarbarian_1.default)(city.player()))
        .forEach((city) => {
        const chance = (0, disease_1.diseaseChance)(city, game);
        if (chance === 0 || game.rng() >= chance) {
            return;
        }
        const lost = (0, disease_1.infect)(city, game);
        if (lost > 0) {
            game.engine.emit('city:disease', city, lost);
        }
    }))),
    new End_1.End('civ3-nature:turn/end/units-ill', new Effect_1.default(() => (0, disease_1.restingUnwell)(game).forEach((unit) => {
        if (game.rng() < disease_1.UNIT_DISEASE_CHANCE) {
            game.engine.emit('unit:disease', unit, unit.tile());
            unit.destroy();
        }
    }))),
    new End_1.End('civ3-nature:turn/end/volcanoes', new Effect_1.default(() => {
        const world = (0, currentWorld_1.default)(game.landMasses);
        if (world === null) {
            return;
        }
        const { smoking, erupted } = (0, eruption_1.stirVolcanoes)(world, game.turn.value(), game);
        smoking.forEach((tile) => game.engine.emit('volcano:smoking', tile));
        erupted.forEach((tile) => game.engine.emit('volcano:erupted', tile));
    })),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=end.js.map