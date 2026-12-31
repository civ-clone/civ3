"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = exports.drawFrom = void 0;
const entering_1 = require("@civ-clone/base-goody-hut/lib/entering");
const Discovered_1 = require("@civ-clone/core-goody-hut/Rules/Discovered");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const villageTable_1 = require("../../villageTable");
const hasCivilizationTrait_1 = require("../../../civilization/lib/hasCivilizationTrait");
const level_1 = require("../../../difficulty/level");
const action_1 = require("./action");
/** One of `items`, each as likely as its `chance` against the others': `null` when none has any. */
const drawFrom = (items, chance, rng) => {
    var _a;
    const total = items.reduce((sum, item) => sum + chance(item), 0);
    if (total <= 0) {
        return null;
    }
    let left = rng() * total;
    return (_a = items.find((item) => (left -= chance(item)) < 0)) !== null && _a !== void 0 ? _a : null;
};
exports.drawFrom = drawFrom;
/** What a village holds is drawn from what it can, as the level has it. */
const getRules = (game) => [
    new Discovered_1.default('civ3-goody-hut:goody-hut/discovered/gone', new Effect_1.default((0, entering_1.removeHut)(game.goodyHuts))),
    new Discovered_1.default('civ3-goody-hut:goody-hut/discovered/outcome', new Effect_1.default((goodyHut, unit) => {
        const chances = (0, villageTable_1.chancesAt)((0, level_1.levelOf)(game.difficulty), (0, hasCivilizationTrait_1.default)(unit.player(), 'expansionist')), action = (0, exports.drawFrom)(goodyHut.actions(unit), (offered) => {
            var _a;
            const village = action_1.villages.get(offered.constructor);
            return village === undefined
                ? (0, villageTable_1.chanceOfAnother)(chances)
                : (_a = chances[village]) !== null && _a !== void 0 ? _a : 0;
        }, game.rng);
        if (action !== null) {
            goodyHut.action(action);
        }
    })),
    new Discovered_1.default('civ3-goody-hut:goody-hut/discovered/told', new Effect_1.default((0, entering_1.emitHutDiscovered)(game.engine))),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=discovered.js.map