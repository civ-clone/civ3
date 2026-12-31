"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.sunStage = exports.warmingChance = exports.canWarm = exports.warmed = exports.warmedTo = exports.CHANCE = exports.TILES_PER_CHANCE = void 0;
const Terrains_1 = require("../Terrains");
// Nobody has found the program's own sum, so these numbers are a simple stand-in: the more of the world is polluted, the
//  likelier each turn that one of its tiles drops a step.
/** The polluted tiles it takes for each of a turn's chances, and what each chance is. */
exports.TILES_PER_CHANCE = 10, exports.CHANCE = 0.1;
/** What each terrain drops to. A Jungle leaves the Grassland under it, and a Forest what is under it
 *  (`beneathForest`), whatever is said here. */
exports.warmedTo = [
    [Terrains_1.Forest, Terrains_1.Grassland],
    [Terrains_1.Jungle, Terrains_1.Grassland],
    [Terrains_1.Grassland, Terrains_1.Plains],
    [Terrains_1.Plains, Terrains_1.Desert],
    [Terrains_1.Swamp, Terrains_1.Coast],
];
/** What `terrain` drops to, or `null` where it stays as it is. */
const warmed = (terrain) => { var _a, _b; return (_b = (_a = exports.warmedTo.find(([From]) => terrain instanceof From)) === null || _a === void 0 ? void 0 : _a[1]) !== null && _b !== void 0 ? _b : null; };
exports.warmed = warmed;
/** Whether `tile` can drop a step. A Marsh only drops into the sea beside it, and not from under those `standing` on it. */
const canWarm = (tile, standing = () => false) => (0, exports.warmed)(tile.terrain()) !== null &&
    (!(tile.terrain() instanceof Terrains_1.Swamp) ||
        (!standing(tile) &&
            tile.getNeighbours().some((other) => other.isWater())));
exports.canWarm = canWarm;
/** The chance that the world warms this turn, with `polluted` tiles in it. */
const warmingChance = (polluted) => 1 - (1 - exports.CHANCE) ** Math.floor(polluted / exports.TILES_PER_CHANCE);
exports.warmingChance = warmingChance;
/** The sun in the status window: none while the world can't warm, then one of four stages. */
const sunStage = (polluted) => {
    const chances = Math.floor(polluted / exports.TILES_PER_CHANCE);
    return chances === 0 ? null : Math.min(chances, 4) - 1;
};
exports.sunStage = sunStage;
//# sourceMappingURL=globalWarming.js.map