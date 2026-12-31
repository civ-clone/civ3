"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = exports.wondersSuit = void 0;
const only_1 = require("../../lib/only");
const Created_1 = require("@civ-clone/core-city-improvement/Rules/Created");
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const CityHeritage_1 = require("../../../culture/CityHeritage");
const civilizationTable_1 = require("../../../civilization/civilizationTable");
const wonderTable_1 = require("../../../wonder/wonderTable");
/** Whether the Great Wonders `player` built, and still has, are between them for both of what they're good at. */
const wondersSuit = (player, game) => {
    var _a, _b, _c;
    const traits = (_c = (_b = (0, civilizationTable_1.civilizationEntry)((_a = player.civilization()) === null || _a === void 0 ? void 0 : _a.constructor)) === null || _b === void 0 ? void 0 : _b.traits) !== null && _c !== void 0 ? _c : [], heritages = game.extension(CityHeritage_1.cityHeritages), built = game.cities
        .getByPlayer(player)
        .filter((city) => !city.destroyed())
        .flatMap((city) => wonderTable_1.wonderTable.filter(({ building }) => { var _a, _b; return ((_b = (_a = heritages.getByCity(city)) === null || _a === void 0 ? void 0 : _a.builtIn(building.name)) !== null && _b !== void 0 ? _b : null) !== null; }));
    return (traits.length > 0 &&
        traits.every((trait) => built.some((wonder) => { var _a; return (_a = wonder.traits) === null || _a === void 0 ? void 0 : _a.includes(trait); })));
};
exports.wondersSuit = wondersSuit;
const getRules = (game) => [
    new Created_1.default('civ3-golden-age:city-improvement/created/golden-age', new Criterion_1.default((building) => wonderTable_1.wonderTable.some((entry) => entry.building === building.constructor)), new Criterion_1.default((building) => (0, only_1.stillToCome)(building.city().player(), game)), new Effect_1.default((building) => {
        const player = building.city().player();
        if ((0, exports.wondersSuit)(player, game)) {
            (0, only_1.startTheirs)(player, only_1.WONDERS, game);
        }
    })),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=wonders.js.map