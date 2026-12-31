"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const ComputerLaunch_1 = require("@civ-clone/base-spaceship/lib/Rules/ComputerLaunch");
const ComputerSpaceshipPart_1 = require("@civ-clone/base-spaceship/lib/Rules/ComputerSpaceshipPart");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const partTable_1 = require("../../partTable");
/** A computer player builds the dearest part it can that no city of its is building, and launches when it may. */
const getRules = () => [
    new ComputerSpaceshipPart_1.default('civ3-spaceship:spaceship/computer/part', new Effect_1.default((spaceship, available, building) => {
        var _a, _b;
        return (_b = (_a = [...partTable_1.default]
            .sort((a, b) => b.cost - a.cost)
            .find(({ part }) => available.includes(part) && !building.includes(part))) === null || _a === void 0 ? void 0 : _a.part) !== null && _b !== void 0 ? _b : null;
    })),
    new ComputerLaunch_1.default('civ3-spaceship:spaceship/computer/launch', new Effect_1.default((spaceship) => spaceship.launchable())),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=computer.js.map