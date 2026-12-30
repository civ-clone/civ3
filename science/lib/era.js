"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.eraIndex = exports.eras = void 0;
/** The four eras, in order. */
exports.eras = ['ancient', 'medieval', 'industrial', 'modern'];
/** How many advances a player knows as each era after the first begins. */
const begins = [20, 43, 64];
/** The era `playerResearch`'s player is in, by its index in `eras`. */
const eraIndex = (playerResearch) => begins.filter((count) => playerResearch.complete().length >= count).length;
exports.eraIndex = eraIndex;
//# sourceMappingURL=era.js.map