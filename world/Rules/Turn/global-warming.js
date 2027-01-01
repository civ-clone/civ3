"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = exports.WARMED_TERRAIN_RULE = exports.WARMING_STRIKE_RULE = exports.WARMING_LEVEL_RULE = exports.WARMING_TARGET_RULE = exports.GLOBAL_WARMING_RULE = void 0;
const globalWarming_1 = require("../../lib/globalWarming");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const End_1 = require("@civ-clone/core-turn-based-game/Rules/End");
const Low_1 = require("@civ-clone/core-rule/Priorities/Low");
const WarmingPollution_1 = require("@civ-clone/base-global-warming/Rules/WarmingPollution");
const TileImprovements_1 = require("../../TileImprovements");
const WarmedTerrain_1 = require("@civ-clone/base-global-warming/Rules/WarmedTerrain");
const WarmingLevel_1 = require("@civ-clone/base-global-warming/Rules/WarmingLevel");
const WarmingStrike_1 = require("@civ-clone/base-global-warming/Rules/WarmingStrike");
const WarmingTarget_1 = require("@civ-clone/base-global-warming/Rules/WarmingTarget");
const globalWarming_2 = require("@civ-clone/base-global-warming/lib/globalWarming");
exports.GLOBAL_WARMING_RULE = 'civ3-world:turn/end/global-warming';
exports.WARMING_TARGET_RULE = 'civ3-world:global-warming/target';
exports.WARMING_LEVEL_RULE = 'civ3-world:global-warming/level';
exports.WARMING_STRIKE_RULE = 'civ3-world:global-warming/strike';
exports.WARMED_TERRAIN_RULE = 'civ3-world:global-warming/terrain';
/**
 * Once everyone has moved, the world may warm (`lib/globalWarming`), and one tile of it drops a step. The level
 *  base-global-warming keeps is how many tiles are polluted.
 */
const getRules = (engine, pendingEffectRegistry, ruleRegistry, tileImprovementRegistry, turn, world, randomNumberGenerator, standing = () => false) => {
    // The tile a warming is for: set as it strikes and used straight after, within the one update.
    let chosen = null;
    return [
        new End_1.End(exports.GLOBAL_WARMING_RULE, new Low_1.default(), new Effect_1.default(() => {
            (0, globalWarming_2.default)({
                Pollution: TileImprovements_1.Pollution,
                engine,
                pendingEffectRegistry,
                ruleRegistry,
                tileImprovementRegistry,
                turn,
                world,
            });
        })),
        // What guns did to the land doesn't warm the world.
        new WarmingPollution_1.default('civ3-world:global-warming/pollution', new Effect_1.default((spoilt) => spoilt.filter((tile) => tileImprovementRegistry
            .getByTile(tile)
            .some((improvement) => improvement instanceof TileImprovements_1.Pollution &&
            !(improvement instanceof TileImprovements_1.Crater))).length)),
        new WarmingTarget_1.default(exports.WARMING_TARGET_RULE, new Effect_1.default((polluted) => polluted)),
        new WarmingLevel_1.default(exports.WARMING_LEVEL_RULE, new Effect_1.default((level, target) => target)),
        new WarmingStrike_1.default(exports.WARMING_STRIKE_RULE, new Effect_1.default((level, polluted) => {
            var _a, _b, _c;
            const chance = (0, globalWarming_1.warmingChance)(polluted);
            if (chance === 0 || randomNumberGenerator() >= chance) {
                return false;
            }
            const tiles = (_b = (_a = world()) === null || _a === void 0 ? void 0 : _a.filter((tile) => (0, globalWarming_1.canWarm)(tile, standing))) !== null && _b !== void 0 ? _b : [];
            chosen =
                (_c = tiles[Math.floor(randomNumberGenerator() * tiles.length)]) !== null && _c !== void 0 ? _c : null;
            return chosen !== null;
        })),
        new WarmedTerrain_1.default(exports.WARMED_TERRAIN_RULE, new Effect_1.default((tile) => tile === chosen ? (0, globalWarming_1.warmed)(tile.terrain()) : null)),
    ];
};
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=global-warming.js.map