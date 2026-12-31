"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const Actions_1 = require("../../Actions");
const Units_1 = require("../../../unit/Units");
const army_1 = require("../../../unit/lib/army");
const Action_1 = require("@civ-clone/core-unit/Rules/Action");
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const Wonder_1 = require("@civ-clone/core-wonder/Wonder");
const AgeOfScience_1 = require("../../AgeOfScience");
const buy_1 = require("@civ-clone/base-treasury/lib/buy");
/** What the great leaders can do, each once, in a city of their own; and joining an army. */
const getRules = (game) => {
    const here = new Criterion_1.default((unit, to, from = unit.tile()) => to === from), ownCity = (unit) => {
        const city = game.cities.getByTile(unit.tile());
        return (city === null || city === void 0 ? void 0 : city.player()) === unit.player() ? city : null;
    }, inOwnCity = new Criterion_1.default((unit) => ownCity(unit) !== null), isMilitary = new Criterion_1.default((unit) => unit instanceof Units_1.MilitaryLeader), isScientific = new Criterion_1.default((unit) => unit instanceof Units_1.ScientificLeader), isLeader = new Criterion_1.default((unit) => unit instanceof Units_1.MilitaryLeader || unit instanceof Units_1.ScientificLeader);
    return [
        new Action_1.Action('civ3-leaders:unit/action/form-army', isMilitary, here, inOwnCity, new Criterion_1.default((unit) => (0, army_1.mayHaveAnother)(unit.player(), game)), new Effect_1.default((unit, to, from = unit.tile()) => new Actions_1.FormArmy(from, to, unit, ownCity(unit), game.rules))),
        new Action_1.Action('civ3-leaders:unit/action/finish-build', isLeader, here, inOwnCity, new Criterion_1.default((unit) => {
            const cityBuild = game.cityBuilds.getByCity(ownCity(unit));
            return (cityBuild.building() !== null &&
                Number.isFinite(cityBuild.remaining()) &&
                cityBuild.remaining() > 0 &&
                // A Great Wonder only for a scientific one.
                (unit instanceof Units_1.ScientificLeader || !(0, buy_1.isBuying)(cityBuild, Wonder_1.default)));
        }), new Effect_1.default((unit, to, from = unit.tile()) => new Actions_1.FinishBuild(from, to, unit, game.cityBuilds.getByCity(ownCity(unit)), game.rules))),
        new Action_1.Action('civ3-leaders:unit/action/start-age-of-science', isScientific, here, inOwnCity, new Criterion_1.default((unit) => game.extension(AgeOfScience_1.agesOfScience).getByPlayer(unit.player()) === null), new Effect_1.default((unit, to, from = unit.tile()) => new Actions_1.StartAgeOfScience(from, to, unit, game))),
        new Action_1.Action('civ3-leaders:unit/action/join-army', here, new Criterion_1.default((unit, to) => (0, army_1.armyFor)(unit, to, game) !== null), new Effect_1.default((unit, to, from = unit.tile()) => new Actions_1.JoinArmy(from, to, unit, (0, army_1.armyFor)(unit, to, game), game))),
    ];
};
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=action.js.map