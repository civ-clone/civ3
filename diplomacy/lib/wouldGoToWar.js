"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.wouldGoToWar = void 0;
const wouldGoToWar_1 = require("@civ-clone/base-diplomacy/lib/wouldGoToWar");
const readers_1 = require("./readers");
const wouldGoToWar = (dependencies, player, other) => (0, wouldGoToWar_1.wouldGoToWar)(dependencies, (0, readers_1.default)(dependencies, other), 4, player, other);
exports.wouldGoToWar = wouldGoToWar;
exports.default = exports.wouldGoToWar;
//# sourceMappingURL=wouldGoToWar.js.map