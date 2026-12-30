"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Feudalism = exports.Fascism = void 0;
const Government_1 = require("@civ-clone/core-government/Government");
// The two governments Civilization III has that neither Civilization nor Civilization II does. An advance has each name
//  too, so each saves under a name of its own.
class Fascism extends Government_1.default {
}
exports.Fascism = Fascism;
Fascism.type = 'FascismGovernment';
class Feudalism extends Government_1.default {
}
exports.Feudalism = Feudalism;
Feudalism.type = 'FeudalismGovernment';
//# sourceMappingURL=NewGovernments.js.map