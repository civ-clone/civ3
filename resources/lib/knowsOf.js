"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.knowsOf = void 0;
const resourceTable_1 = require("../resourceTable");
/** Whether `player` can make out `resource`, a resource's class: they have the advance that shows it, if it needs one. */
const knowsOf = (player, resource, { playerResearch }) => {
    var _a;
    const revealedBy = (_a = resourceTable_1.resourceTable.find((entry) => entry.resource === resource)) === null || _a === void 0 ? void 0 : _a.revealedBy;
    return (revealedBy === undefined ||
        playerResearch.getByPlayer(player).completed(revealedBy));
};
exports.knowsOf = knowsOf;
exports.default = exports.knowsOf;
//# sourceMappingURL=knowsOf.js.map