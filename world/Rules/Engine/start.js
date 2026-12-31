"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const RuleRegistry_1 = require("@civ-clone/core-rule/RuleRegistry");
const Engine_1 = require("@civ-clone/core-engine/Engine");
const LandMassRegistry_1 = require("@civ-clone/core-world/LandMassRegistry");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const Start_1 = require("@civ-clone/core-engine/Rules/Start");
const startWorld_1 = require("@civ-clone/base-world-start/lib/startWorld");
const getRules = (ruleRegistry = RuleRegistry_1.instance, engine = Engine_1.instance, landMassRegistry = LandMassRegistry_1.instance) => [
    new Start_1.default(new Effect_1.default(() => {
        (0, startWorld_1.default)(ruleRegistry, engine, {
            landMassRegistry,
            // A Standard map, on the game's own isometric grid, unless the `topologyId` option names another.
            defaults: {
                topologyId: 'staggered-iso',
                height: 100,
                width: 50,
                landCoverage: 0.3,
                landSize: 0.2,
                maxIterations: 20,
            },
            topologyIds: ['staggered-iso', 'square', 'hex-odd-r'],
            // There's no Earth for these rules yet, so asking for one is refused rather than given another world.
            check: () => {
                if (engine.option('earth', false)) {
                    throw new Error("start: these rules have no Earth map yet, so the 'earth' option can't be used.");
                }
            },
        });
    })),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=start.js.map