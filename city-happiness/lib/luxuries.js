"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.luxuryFaces = exports.facesOf = exports.luxuriesOf = void 0;
const buildings_1 = require("../../city-improvement/lib/buildings");
const network_1 = require("../../resources/lib/network");
const resourceTable_1 = require("../../resources/resourceTable");
/** The kinds of luxury `city` is joined to, by the trade network. */
const luxuriesOf = (city, game) => [
    ...(0, network_1.default)(game).groupOf(city).resources.keys(),
].filter((Resource) => { var _a; return ((_a = (0, resourceTable_1.resourceEntry)(Resource)) === null || _a === void 0 ? void 0 : _a.kind) === 'luxury'; });
exports.luxuriesOf = luxuriesOf;
/** How many happy faces the `nth` kind of luxury makes (from 1): one, or with a Marketplace 1, 1, 2, 2, 3, 3 and so on. */
const facesOf = (nth, hasMarketplace) => hasMarketplace ? Math.ceil(nth / 2) : 1;
exports.facesOf = facesOf;
/** Each kind of luxury `city` has, and the happy faces it makes. */
const luxuryFaces = (city, game) => {
    const luxuries = (0, exports.luxuriesOf)(city, game), hasMarketplace = luxuries.length > 0 &&
        (0, buildings_1.activeBuildings)(city, game).some(({ entry }) => entry.luxuryTrade);
    return luxuries.map((Resource, index) => [
        Resource,
        (0, exports.facesOf)(index + 1, hasMarketplace),
    ]);
};
exports.luxuryFaces = luxuryFaces;
exports.default = exports.luxuryFaces;
//# sourceMappingURL=luxuries.js.map