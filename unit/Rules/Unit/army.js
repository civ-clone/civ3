"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = exports.ARMY_MOVES = void 0;
const Yields_1 = require("@civ-clone/core-unit/Yields");
const army_1 = require("../../lib/army");
const Units_1 = require("../../Units");
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const Defeated_1 = require("@civ-clone/core-unit/Rules/Defeated");
const Destroyed_1 = require("@civ-clone/core-unit/Rules/Destroyed");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const Priorities_1 = require("@civ-clone/core-rule/Priorities");
const Yield_1 = require("@civ-clone/core-unit/Rules/Yield");
const UnitImprovements_1 = require("../../UnitImprovements");
const ArmyMembers_1 = require("../../ArmyMembers");
const veteranPromotionRules_1 = require("@civ-clone/base-unit-veteran-promotion/lib/veteranPromotionRules");
/** What an army has beyond the moves of its slowest member. */
exports.ARMY_MOVES = 1;
/** What an army makes of its members. One without any has what the table gives it, and can neither attack nor defend. */
const worked = [
    [Yields_1.Attack, (army, game) => (0, army_1.armyStrength)(army, 'attack', game)],
    [Yields_1.Defence, (army, game) => (0, army_1.armyStrength)(army, 'defence', game)],
    [
        Yields_1.HitPoints,
        (army, game) => (0, army_1.membersOf)(army, game).reduce((total, member) => total + (0, army_1.memberHitPoints)(member), 0),
    ],
    [
        Yields_1.Movement,
        (army, game) => Math.min(...(0, army_1.membersOf)(army, game).map(({ entry }) => entry.movement)) +
            exports.ARMY_MOVES,
    ],
];
const getRules = (game) => [
    ...worked.map(([YieldType, work]) => new Yield_1.Yield(`civ3-unit:unit/yield/army/${YieldType.name}`, 
    // After what the table has for one.
    new Priorities_1.Low(), new Criterion_1.default((unit, unitYield) => unit instanceof Units_1.ArmyUnit && unitYield instanceof YieldType), new Effect_1.default((unit, unitYield) => {
        if ((0, army_1.membersOf)(unit, game).length > 0) {
            unitYield.set(work(unit, game));
        }
    }))),
    new Defeated_1.default('civ3-unit:unit/defeated/victorious-army', new Criterion_1.default((loser, winner, action) => winner instanceof Units_1.ArmyUnit &&
        !winner.destroyed() &&
        (0, veteranPromotionRules_1.isBattle)(loser, winner, action) &&
        !game.unitImprovements
            .getByUnit(winner)
            .some((improvement) => improvement instanceof UnitImprovements_1.Victorious)), new Effect_1.default((loser, winner) => game.unitImprovements.register(new UnitImprovements_1.Victorious(winner)))),
    new Destroyed_1.default('civ3-unit:unit/destroyed/army-members', new Criterion_1.default((unit) => unit instanceof Units_1.ArmyUnit), new Effect_1.default((unit) => {
        const armies = game.extension(ArmyMembers_1.armyMembers), members = armies.getByArmy(unit);
        if (members !== null) {
            armies.unregister(members);
        }
    })),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=army.js.map