"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.collectsGold = void 0;
const PlayerGovernmentRegistry_1 = require("@civ-clone/core-government/PlayerGovernmentRegistry");
const Governments_1 = require("../../government/Governments");
const governedBy_1 = require("@civ-clone/base-government-change/lib/governedBy");
/**
 * Whether `player`'s cities' gold reaches their treasury and their buildings are paid for: not under Anarchy, which has
 *  no commerce to pay with. No source says what upkeep does then: not charging it is ours. Collecting the gold and
 *  counting it both ask this.
 */
const collectsGold = (player, playerGovernmentRegistry = PlayerGovernmentRegistry_1.instance) => !(0, governedBy_1.default)(player, [Governments_1.Anarchy], playerGovernmentRegistry);
exports.collectsGold = collectsGold;
exports.default = exports.collectsGold;
//# sourceMappingURL=collects.js.map