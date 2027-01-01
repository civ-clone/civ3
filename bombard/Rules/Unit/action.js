"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const Action_1 = require("@civ-clone/core-unit/Rules/Action");
const aircraft_1 = require("../../lib/aircraft");
const targets_1 = require("../../lib/targets");
const AirSuperiority_1 = require("../../AirSuperiority");
const Bombard_1 = require("../../Bombard");
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const bases_1 = require("../../lib/bases");
const sight_1 = require("../../lib/sight");
const carrier_1 = require("../../lib/carrier");
const NuclearAttack_1 = require("@civ-clone/base-unit-action-nuclear-attack/NuclearAttack");
const nuclear_1 = require("../../lib/nuclear");
const Patrolling_1 = require("../../Patrolling");
const PrecisionStrike_1 = require("../../PrecisionStrike");
const precision_1 = require("../../lib/precision");
const reconnaissance_1 = require("../../lib/reconnaissance");
const Reconnaissance_1 = require("../../Reconnaissance");
const Rebase_1 = require("../../Rebase");
const StealthBombard_1 = require("../../StealthBombard");
const stealth_1 = require("../../lib/stealth");
const sleepAboard_1 = require("@civ-clone/base-unit-orders/sleepAboard");
const attacks_1 = require("../../../unit/Rules/Unit/attacks");
const unitTable_1 = require("../../../unit/unitTable");
const getRules = (game) => {
    const ownCity = (unit, to) => { var _a; return ((_a = game.cities.getByTile(to)) === null || _a === void 0 ? void 0 : _a.player()) === unit.player(); };
    return [
        new Action_1.Action('civ3-bombard:unit/action/bombard', new Criterion_1.default((unit) => (0, aircraft_1.bombardRange)(unit) > 0), Action_1.hasMovesLeft, new Criterion_1.default((unit, to) => (0, targets_1.inRange)(unit, to)), new Criterion_1.default((unit) => (0, attacks_1.mayAttackAgain)(unit, game)), 
        // Guns aboard a ship are cargo.
        new Criterion_1.default((unit, to, from = unit.tile()) => !(0, sleepAboard_1.isLandUnitAtSea)(unit, from)), new Criterion_1.default((unit, to) => (0, targets_1.targetsOn)(unit, to, game).length > 0), 
        // Nobody fires at what they can't see, or learns by asking that it is there.
        new Criterion_1.default((unit, to) => (0, sight_1.canSee)(unit.player(), to, game)), new Effect_1.default((unit, to, from = unit.tile()) => new Bombard_1.default(from, to, unit, game.rules))),
        new Action_1.Action('civ3-bombard:unit/action/precision-strike', Action_1.hasMovesLeft, new Criterion_1.default((unit) => (0, precision_1.isPrecise)(unit, game)), new Criterion_1.default((unit, to) => (0, targets_1.inRange)(unit, to)), new Criterion_1.default((unit) => (0, attacks_1.mayAttackAgain)(unit, game)), new Criterion_1.default((unit, to) => (0, precision_1.precisionTargetsOn)(unit, to, game).length > 0), new Criterion_1.default((unit, to) => (0, sight_1.canSee)(unit.player(), to, game)), new Effect_1.default((unit, to, from = unit.tile()) => new PrecisionStrike_1.default(from, to, unit, game.rules))),
        new Action_1.Action('civ3-bombard:unit/action/stealth-bombard', new Criterion_1.default((unit) => (0, aircraft_1.bombardRange)(unit) > 0), Action_1.hasMovesLeft, new Criterion_1.default((unit, to) => (0, targets_1.inRange)(unit, to)), new Criterion_1.default((unit) => (0, attacks_1.mayAttackAgain)(unit, game)), new Criterion_1.default((unit, to) => (0, stealth_1.stealthTargets)(unit, to, game).length > 0), new Criterion_1.default((unit, to) => (0, sight_1.canSee)(unit.player(), to, game)), new Effect_1.default((unit, to, from = unit.tile()) => new StealthBombard_1.default(from, to, unit, game))),
        new Action_1.Action('civ3-bombard:unit/action/reconnaissance', Action_1.hasMovesLeft, new Criterion_1.default((unit, to) => (0, reconnaissance_1.canReconnoitre)(unit, to)), new Effect_1.default((unit, to, from = unit.tile()) => new Reconnaissance_1.default(from, to, unit, game.rules))),
        new Action_1.Action('civ3-bombard:unit/action/nuclear-attack', Action_1.hasMovesLeft, new Criterion_1.default((unit, to) => (0, nuclear_1.isNuclearTarget)(unit, to, game)), new Effect_1.default((unit, to, from = unit.tile()) => new NuclearAttack_1.default(from, to, unit, game.rules))),
        new Action_1.Action('civ3-bombard:unit/action/rebase', new Criterion_1.default((unit, to) => (0, bases_1.canRebase)(unit, to, game)), new Effect_1.default((unit, to, from = unit.tile()) => new Rebase_1.default(from, to, unit, game.rules, ownCity(unit, to) ? null : (0, carrier_1.default)(unit, to, game), game.transports))),
        new Action_1.Action('civ3-bombard:unit/action/air-superiority', new Criterion_1.default((unit) => { var _a, _b; return (0, aircraft_1.isAircraft)(unit) && ((_b = (_a = (0, unitTable_1.unitEntry)(unit)) === null || _a === void 0 ? void 0 : _a.attack) !== null && _b !== void 0 ? _b : 0) > 0; }), Action_1.hasMovesLeft, new Criterion_1.default((unit, to, from = unit.tile()) => to === from), new Criterion_1.default((unit) => !(unit.busy() instanceof Patrolling_1.default)), new Effect_1.default((unit, to, from = unit.tile()) => new AirSuperiority_1.default(from, to, unit, game.rules))),
    ];
};
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=action.js.map