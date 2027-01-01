"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = exports.plunderShare = exports.PLUNDER_RULE = void 0;
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const Revolt_1 = require("@civ-clone/base-territory/Revolt");
const CityGrowthRegistry_1 = require("@civ-clone/core-city-growth/CityGrowthRegistry");
const CityRegistry_1 = require("@civ-clone/core-city/CityRegistry");
const Engine_1 = require("@civ-clone/core-engine/Engine");
const PlayerTreasuryRegistry_1 = require("@civ-clone/core-treasury/PlayerTreasuryRegistry");
const Captured_1 = require("@civ-clone/core-city/Rules/Captured");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const Yields_1 = require("@civ-clone/library-city/Yields");
const High_1 = require("@civ-clone/core-rule/Priorities/High");
const isBarbarian_1 = require("@civ-clone/base-civilization-barbarian/isBarbarian");
exports.PLUNDER_RULE = 'civ3-city:city/captured/plunder';
const plunderShare = (size, gold, citizens) => Math.trunc(32000 / size) > gold
    ? Math.trunc((gold * size) / (citizens + 1))
    : Math.trunc(gold / (citizens + 1)) * size;
exports.plunderShare = plunderShare;
const getRules = ({ cityGrowthRegistry = CityGrowthRegistry_1.instance, cityRegistry = CityRegistry_1.instance, engine = Engine_1.instance, playerTreasuryRegistry = PlayerTreasuryRegistry_1.instance, } = {}) => {
    const goldOf = (player) => {
        var _a;
        return (_a = playerTreasuryRegistry
            .getByPlayer(player)
            .find((treasury) => treasury.yield() === Yields_1.Gold)) !== null && _a !== void 0 ? _a : null;
    }, sizeOf = (city) => cityGrowthRegistry.getByCity(city).size();
    return [
        new Captured_1.default(exports.PLUNDER_RULE, new High_1.default(), 
        // A city that goes over of its own accord leaves its old owner's gold alone.
        new Criterion_1.default((city, captor, loser, cause) => !(0, Revolt_1.isRevolt)(cause)), new Effect_1.default((city, captor, loser, cause) => {
            var _a;
            const loserGold = goldOf(loser);
            if (loserGold === null) {
                return;
            }
            const gold = loserGold.value(), citizens = cityRegistry
                .getByPlayer(loser)
                .filter((other) => other !== city)
                .reduce((total, other) => total + sizeOf(other), sizeOf(city)), amount = Math.min(Math.max((0, exports.plunderShare)(sizeOf(city), gold, citizens), 0), gold);
            if (amount <= 0) {
                return;
            }
            loserGold.subtract(amount);
            if (!(0, isBarbarian_1.default)(captor)) {
                (_a = goldOf(captor)) === null || _a === void 0 ? void 0 : _a.add(amount);
            }
            engine.emit('city:plundered', city, captor, loser, amount, cause);
        })),
    ];
};
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=plunder.js.map