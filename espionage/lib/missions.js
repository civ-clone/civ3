"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CHANCE_WATCH_ENDS = exports.CHANCE_TO_PLANT = exports.CHANCE_IF_UNSEEN = exports.chanceOfGettingAway = exports.cautionPrice = exports.cautions = exports.missionEntry = exports.missionTable = void 0;
exports.missionTable = [
    { name: 'embassy', by: ['diplomat'], cost: 20 },
    { name: 'investigate', by: ['diplomat', 'spy'], cost: 10, inCity: true },
    {
        name: 'steal-technology',
        by: ['diplomat', 'spy'],
        cost: 10,
        risky: true,
    },
    // The rules file has the rest done by spies, but for planting one, which is a diplomat's work as there is none yet.
    { name: 'plant-spy', by: ['diplomat'], cost: 60 },
    { name: 'steal-map', by: ['spy'], cost: 1, risky: true },
    { name: 'steal-plans', by: ['spy'], cost: 10, risky: true },
    { name: 'propaganda', by: ['spy'], cost: 100, inCity: true },
    { name: 'sabotage', by: ['spy'], cost: 10, inCity: true, risky: true },
    { name: 'expose-spy', by: ['spy'], cost: 80, risky: true },
];
const missionEntry = (name) => { var _a; return (_a = exports.missionTable.find((entry) => entry.name === name)) !== null && _a !== void 0 ? _a : null; };
exports.missionEntry = missionEntry;
exports.cautions = [
    'immediately',
    'carefully',
    'safely',
];
/**
 * How many times the price each comes to. Players' study says to "multiply by 50% for carefully", which is read as half as
 *  much again: the manual has more money buy better odds.
 */
exports.cautionPrice = {
    immediately: 1,
    carefully: 1.5,
    safely: 2,
};
/** The chances of not being caught, in percent, from the same study: a diplomat's, a spy's and a veteran spy's. */
const chances = {
    diplomat: { immediately: 40, carefully: 55, safely: 65 },
    spy: { immediately: 60, carefully: 75, safely: 85 },
    veteran: { immediately: 70, carefully: 85, safely: 95 },
};
const chanceOfGettingAway = (agent, isVeteran, caution) => chances[agent === 'spy' && isVeteran ? 'veteran' : agent][caution];
exports.chanceOfGettingAway = chanceOfGettingAway;
/** The chance, in percent, that an agent nobody catches does what it came for. */
exports.CHANCE_IF_UNSEEN = 80;
/** The chance, in percent, that a spy is planted; and that a host who caught one stops looking for more in a turn. */
exports.CHANCE_TO_PLANT = 50;
exports.CHANCE_WATCH_ENDS = 100 / 3;
//# sourceMappingURL=missions.js.map