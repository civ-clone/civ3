"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.wins = exports.attacks = void 0;
const countedEachTurn_1 = require("@civ-clone/base-unit-orders/countedEachTurn");
/** How often each unit has attacked this turn, and how often it has won, attacked or attacking. */
exports.attacks = (0, countedEachTurn_1.countedEachTurn)('civ3-unit:attacks'), exports.wins = (0, countedEachTurn_1.countedEachTurn)('civ3-unit:wins');
//# sourceMappingURL=battles.js.map