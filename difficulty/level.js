"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.costFactor = exports.levelNumbers = exports.levelOf = void 0;
const levels_1 = require("./data/levels");
const Difficulties_1 = require("./Difficulties");
/**
 * The level a game is played at, 0 (Chieftain) to 7 (Sid). A game with none set plays at Regent, where the computer
 *  players pay what a person does.
 */
const levelOf = (gameDifficultyRegistry) => { var _a; return ((_a = gameDifficultyRegistry.get()) !== null && _a !== void 0 ? _a : Difficulties_1.Regent).level(); };
exports.levelOf = levelOf;
/** What the game's level changes. One beyond the last, from another rule set's level, plays as the last. */
const levelNumbers = (gameDifficultyRegistry) => levels_1.levels[Math.min((0, exports.levelOf)(gameDifficultyRegistry), levels_1.levels.length - 1)];
exports.levelNumbers = levelNumbers;
/** What a player's builds, growth and research are measured against, in tenths. */
const costFactor = (gameDifficultyRegistry, human) => (human ? 10 : (0, exports.levelNumbers)(gameDifficultyRegistry).computerCost);
exports.costFactor = costFactor;
//# sourceMappingURL=level.js.map