"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.isGun = void 0;
const Types_1 = require("../../unit/Types");
const unitTable_1 = require("../../unit/unitTable");
/** Whether `unit` is a gun, which can't fight for itself. */
const isGun = (unit) => {
    var _a, _b, _c;
    return unit instanceof Types_1.Land &&
        ((_c = (_b = (_a = (0, unitTable_1.unitEntry)(unit)) === null || _a === void 0 ? void 0 : _a.jobs) === null || _b === void 0 ? void 0 : _b.includes('artillery')) !== null && _c !== void 0 ? _c : false);
};
exports.isGun = isGun;
//# sourceMappingURL=guns.js.map