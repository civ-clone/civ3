"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.requiredAdvanceFor = exports.requiredAdvances = void 0;
const unitTable_1 = require("../unitTable");
/** The advance a city's player needs before it can build each unit. Units not listed need none. */
exports.requiredAdvances = unitTable_1.unitTable.flatMap(({ unit, advance }) => advance === undefined ? [] : [[unit, advance]]);
/** The advance `UnitType` needs, or `null` when it needs none. */
const requiredAdvanceFor = (UnitType) => { var _a, _b; return (_b = (_a = exports.requiredAdvances.find(([Type]) => Type === UnitType)) === null || _a === void 0 ? void 0 : _a[1]) !== null && _b !== void 0 ? _b : null; };
exports.requiredAdvanceFor = requiredAdvanceFor;
exports.default = exports.requiredAdvances;
//# sourceMappingURL=requiredAdvances.js.map