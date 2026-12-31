"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.hasVeteranSpies = exports.watchFor = exports.spyOf = void 0;
const Governments_1 = require("../../government/Governments");
const PlantedSpy_1 = require("../Records/PlantedSpy");
const SpiesWatchedFor_1 = require("../Records/SpiesWatchedFor");
const governmentOf_1 = require("../../government/lib/governmentOf");
/** The spy `holder` has with `host`, if there is one. */
const spyOf = (holder, host, { interactions }) => {
    var _a;
    return (_a = interactions
        .getByPlayers(holder, host)
        .find((interaction) => interaction instanceof PlantedSpy_1.default && interaction.holder() === holder)) !== null && _a !== void 0 ? _a : null;
};
exports.spyOf = spyOf;
/** What says that `host` is on the lookout for `holder`'s spies. */
const watchFor = (holder, host, { interactions }) => {
    var _a;
    return (_a = interactions
        .getByPlayers(holder, host)
        .find((interaction) => interaction instanceof SpiesWatchedFor_1.default &&
        interaction.holder() === holder)) !== null && _a !== void 0 ? _a : null;
};
exports.watchFor = watchFor;
/** Whether `player`'s spies are veterans, as a government that spies on its own people has them. */
const hasVeteranSpies = (player, game) => [Governments_1.Communism, Governments_1.Fascism].includes((0, governmentOf_1.default)(player, game).government);
exports.hasVeteranSpies = hasVeteranSpies;
//# sourceMappingURL=agents.js.map