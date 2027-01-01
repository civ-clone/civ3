"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = exports.FIGHTING_SHIP = exports.TURNS_ON_AN_AIRCRAFT = exports.TURNS_ON_A_GUN = exports.MOST_BOMBERS = exports.CITIES_A_FIGHTER = exports.CITIES_A_BOMBER = exports.FIGHTER_NEED = exports.BOMBER_NEED = exports.GUN_NEED = void 0;
// What a computer player at war builds beyond those who attack and defend: guns to hold the cities near the enemy's,
//  bombers and fighters. How many, and how much they're wanted, is ours. What each is for is the original's (`jobs`).
const ArmySize_1 = require("@civ-clone/base-leader-personality/Rules/Player/ArmySize");
const combine_1 = require("@civ-clone/base-leader-personality/lib/combine");
const UnitsWanted_1 = require("@civ-clone/base-strategy-ai/Rules/UnitsWanted");
const front_1 = require("../../lib/front");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const Guns_1 = require("../../Strategies/Guns");
const Roles_1 = require("@civ-clone/base-unit-role/Roles");
const unitTable_1 = require("../../../unit/unitTable");
const UnitRoles_1 = require("@civ-clone/base-unit-role/Rules/UnitRoles");
/** How much each is wanted by a player with none, where an attacker is worth 4 and a defender for another city 3. */
exports.GUN_NEED = 2;
exports.BOMBER_NEED = 2;
exports.FIGHTER_NEED = 1.5;
/** How many cities have a bomber between them, and a fighter, and how many bombers are enough. */
exports.CITIES_A_BOMBER = 3;
exports.CITIES_A_FIGHTER = 5;
exports.MOST_BOMBERS = 8;
/** The most turns a city spends on a gun, and on an aircraft, which costs more. */
exports.TURNS_ON_A_GUN = 10;
exports.TURNS_ON_AN_AIRCRAFT = 20;
/** The least a ship attacks with to be built to fight: a Curragh is listed as one that does, for want of anything else to be. */
exports.FIGHTING_SHIP = 2;
const firepower = ({ bombard }) => bombard === undefined
    ? 0
    : bombard.strength * bombard.rate * Math.max(1, bombard.range), isFor = (Type, job) => {
    var _a, _b, _c;
    return typeof Type === 'function' &&
        ((_c = (_b = (_a = (0, unitTable_1.unitEntry)(Type)) === null || _a === void 0 ? void 0 : _a.jobs) === null || _b === void 0 ? void 0 : _b.includes(job)) !== null && _c !== void 0 ? _c : false);
};
/** How many of `player`'s units are for `job`, with those their cities are building. */
const countOf = (player, job, game) => game.units
    .getByPlayer(player)
    .filter((unit) => !unit.destroyed() && isFor(unit.constructor, job))
    .length +
    game.cities
        .getByPlayer(player)
        .filter((city) => { var _a; return isFor((_a = game.cityBuilds.getByCity(city).building()) === null || _a === void 0 ? void 0 : _a.item(), job); }).length;
const arms = [
    {
        id: 'guns',
        job: 'artillery',
        need: exports.GUN_NEED,
        turns: exports.TURNS_ON_A_GUN,
        rate: firepower,
        wanted: (player, theirs, game) => Guns_1.GUNS_A_CITY *
            game.cities
                .getByPlayer(player)
                .filter((city) => !city.destroyed() && (0, front_1.nearest)(city.tile(), theirs) <= Guns_1.NEAR_THE_FRONT).length,
    },
    {
        id: 'bombers',
        job: 'bombing',
        need: exports.BOMBER_NEED,
        turns: exports.TURNS_ON_AN_AIRCRAFT,
        rate: firepower,
        wanted: (player, theirs, game) => Math.min(exports.MOST_BOMBERS, Math.ceil(game.cities.getByPlayer(player).length / exports.CITIES_A_BOMBER)),
    },
    {
        id: 'fighters',
        job: 'airSuperiority',
        need: exports.FIGHTER_NEED,
        turns: exports.TURNS_ON_AN_AIRCRAFT,
        rate: ({ attack, defence }) => attack + defence,
        wanted: (player, theirs, game) => Math.ceil(game.cities.getByPlayer(player).length / exports.CITIES_A_FIGHTER),
    },
];
const getRules = (game) => [
    ...arms.map(({ id, job, need, turns, rate, wanted }) => new UnitsWanted_1.default(`civ3-computer-player:city/units-wanted/${id}`, new Effect_1.default((city, offers) => {
        const [best] = offers
            .filter((offer) => offer.turns <= turns && isFor(offer.unit, job))
            .map((offer) => [
            offer,
            rate((0, unitTable_1.unitEntry)(offer.unit)),
        ])
            .sort(([a, rateA], [b, rateB]) => rateB - rateA || a.cost - b.cost);
        if (best === undefined) {
            return null;
        }
        const player = city.player(), theirs = (0, front_1.enemyCities)(player, game);
        return theirs.length === 0
            ? null
            : {
                unit: best[0].unit,
                need,
                have: countOf(player, job, game),
                // More for a leader who keeps a large army, and fewer for one who keeps a small one.
                wanted: Math.round(wanted(player, theirs, game) *
                    (0, combine_1.product)(game.rules, ArmySize_1.default, player, null)),
            };
    }))),
    // The shared computer players build and sail whatever is for war at sea by its role.
    ...unitTable_1.unitTable
        .filter(({ attack, jobs }) => (jobs === null || jobs === void 0 ? void 0 : jobs.includes('warship')) && attack >= exports.FIGHTING_SHIP)
        .map(({ unit }) => (0, UnitRoles_1.unitRole)('civ3-computer-player:unit/role', unit, Roles_1.NavalSuperiorityRole)),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=arms.js.map