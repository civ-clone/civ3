"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.registerLeaders = void 0;
const LeaderRegistry_1 = require("@civ-clone/core-civilization/LeaderRegistry");
const civilizationTable_1 = require("./civilizationTable");
/** One leader for each civilization. */
const registerLeaders = (leaderRegistry = LeaderRegistry_1.instance) => leaderRegistry.register(...civilizationTable_1.civilizationTable.map(({ leader }) => leader));
exports.registerLeaders = registerLeaders;
exports.default = exports.registerLeaders;
//# sourceMappingURL=registerLeaders.js.map