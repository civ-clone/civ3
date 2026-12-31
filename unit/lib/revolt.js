"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.isRevolt = exports.Revolt = void 0;
/** Why a city changed hands with nobody taking it: it went over to a culture it admires more. */
class Revolt {
}
exports.Revolt = Revolt;
/** Whether a city was captured by its own people rather than by force. */
const isRevolt = (cause) => cause instanceof Revolt;
exports.isRevolt = isRevolt;
exports.default = exports.isRevolt;
//# sourceMappingURL=revolt.js.map