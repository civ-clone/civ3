"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.haveSignedPeace = void 0;
const Declarations_1 = require("@civ-clone/library-diplomacy/Declarations");
/**
 * Whether the two have ever signed a peace, to end a war, rather than only had the one that civilizations meet in: that
 *  one is their first. (Two that first met at war, by a pact kept, had none, so the one that ends it isn't told apart.)
 */
const haveSignedPeace = ({ interactions }, one, two) => interactions
    .getByPlayers(one, two)
    .filter((interaction) => interaction instanceof Declarations_1.Peace).length > 1;
exports.haveSignedPeace = haveSignedPeace;
exports.default = exports.haveSignedPeace;
//# sourceMappingURL=signedPeace.js.map