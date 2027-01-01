"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.lending = void 0;
const embargoes_1 = require("@civ-clone/base-deal-term-embargo/embargoes");
const lending_1 = require("@civ-clone/base-deal-term-resource/lending");
const standing_1 = require("../../diplomacy/lib/standing");
const knowsOf_1 = require("./knowsOf");
const network_1 = require("./network");
const resourceTable_1 = require("../resourceTable");
/**
 * What civilizations lend each other: a source each of luxuries and strategic resources, their last too, while trade can
 *  go between their capitals, they aren't at war, and neither has agreed to an embargo on the other. What is borrowed can't be
 *  lent on, and nobody is lent what they couldn't make out.
 */
const lending = (game) => {
    const tradable = resourceTable_1.resourceTable.filter(({ kind }) => kind !== 'bonus');
    return {
        resources: tradable.map(({ resource }) => resource),
        spare: (from, to, resource) => (0, knowsOf_1.default)(to, resource, game) &&
            !(0, embargoes_1.isEmbargoed)(game, from, to) &&
            !(0, standing_1.atWar)({ interactionRegistry: game.interactions }, from, to) &&
            (0, network_1.default)(game).areJoined(from, to)
            ? Math.max(0, (0, network_1.default)(game).supplied(from, resource) -
                (0, lending_1.lentBy)(game, from, resource))
            : 0,
        // An embargo is on new trade: what is lent already goes on until its turns are up.
        // A road cut, a Harbor lost or an enemy's ship in the way ends it as much as a mine that's gone.
        isCovered: (loan) => (0, network_1.default)(game).supplied(loan.from(), loan.resource()) >=
            (0, lending_1.lentBy)(game, loan.from(), loan.resource()) &&
            (0, network_1.default)(game).areJoined(loan.from(), loan.to()),
    };
};
exports.lending = lending;
exports.default = exports.lending;
//# sourceMappingURL=lending.js.map