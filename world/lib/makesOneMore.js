"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.makesOneMore = void 0;
const governmentTileYield_1 = require("./governmentTileYield");
/**
 * Has a tile that makes any of `YieldType` make one more, because of `provider`. What the government takes comes after,
 *  so where it takes one off anything over two, a tile that makes two is no better.
 */
const makesOneMore = (YieldType, provider, yields, government) => {
    const ofType = yields.filter((tileYield) => tileYield instanceof YieldType), made = ofType
        .flatMap((tileYield) => tileYield.values())
        .filter(([, by]) => by !== governmentTileYield_1.DESPOTISM_PENALTY)
        .reduce((total, [value]) => total + value, 0), now = ofType.reduce((total, tileYield) => total + tileYield.value(), 0);
    if (made < 1) {
        return;
    }
    yields.push(new YieldType(1, provider));
    const taken = now + 1 - (0, governmentTileYield_1.despotismPenalty)(made + 1, government);
    // Said apart, so that whatever makes one more after this counts this one too.
    if (taken > 0) {
        yields.push(new YieldType(-taken, governmentTileYield_1.DESPOTISM_PENALTY));
    }
};
exports.makesOneMore = makesOneMore;
exports.default = exports.makesOneMore;
//# sourceMappingURL=makesOneMore.js.map