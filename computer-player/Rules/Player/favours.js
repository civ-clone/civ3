"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = exports.FAVOURED = void 0;
// What each civilization's cities build sooner than another's would. The original lists what they are for each, and not
//  how much it counts: those who have tried it out found little, so neither does it here. The amount is ours.
const BuildWeight_1 = require("@civ-clone/base-leader-personality/Rules/Player/BuildWeight");
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const civilizationTable_1 = require("../../../civilization/civilizationTable");
const favours_1 = require("../../lib/favours");
/** How much more an item counts for that its builder favours, however many ways it does. */
exports.FAVOURED = 1.25;
const getRules = () => [
    new BuildWeight_1.default('civ3-computer-player:player/build-weight/civilization', new Criterion_1.default((player, item) => {
        var _a, _b;
        const builds = (_b = (0, civilizationTable_1.civilizationEntry)((_a = player.civilization()) === null || _a === void 0 ? void 0 : _a.constructor)) === null || _b === void 0 ? void 0 : _b.builds;
        return (builds !== undefined &&
            (0, favours_1.favouredBy)(item).some((sort) => builds.includes(sort)));
    }), new Effect_1.default(() => exports.FAVOURED)),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=favours.js.map