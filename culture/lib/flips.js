"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.chanceOfFlip = exports.flipChance = exports.capitalOf = exports.garrisonOf = void 0;
const CityImprovements_1 = require("../../city-improvement/CityImprovements");
const Types_1 = require("../../unit/Types");
const NonCombatant_1 = require("@civ-clone/base-unit-trait-non-combatant/NonCombatant");
const cityStatus_1 = require("../../city-happiness/lib/cityStatus");
const civ1Distance_1 = require("../../world/lib/civ1Distance");
const borders_1 = require("./borders");
const standing_1 = require("./standing");
const Foreigners_1 = require("../Foreigners");
const TileOwner_1 = require("@civ-clone/core-territory/TileOwner");
/** The land units in `city` that can fight: what keeps a city from going over, and its people from resisting. */
const garrisonOf = (city, { units }) => units.getByTile(city.tile()).filter((unit) => unit.player() === city.player() &&
    unit instanceof Types_1.Land &&
    !unit.hasTrait(NonCombatant_1.default) &&
    // An army with nobody in it holds nothing.
    unit.defence().value() > 0);
exports.garrisonOf = garrisonOf;
const capitalOf = (player, { cityImprovements }) => {
    var _a, _b;
    return (_b = (_a = cityImprovements
        .getByType(CityImprovements_1.Palace)
        .find((palace) => palace.city().player() === player && !palace.city().destroyed())) === null || _a === void 0 ? void 0 : _a.city()) !== null && _b !== void 0 ? _b : null;
};
exports.capitalOf = capitalOf;
/** The chance in a turn that a city goes over to a rival, from the numbers it depends on. */
const flipChance = ({ citizens, resisting, tiles, moreCultureHere, mood, theirCulture, ourCulture, garrison, toTheirCapital, toOurCapital, }) => {
    const drawn = (citizens + resisting + tiles) *
        (moreCultureHere ? 2 : 1) *
        { calm: 1, celebrating: 0.5, disorder: 2 }[mood] *
        (theirCulture / Math.max(1, ourCulture)), distance = Math.min(8000, Math.max(500, 2000 * (toTheirCapital / Math.max(1, toOurCapital))));
    return Math.max(0, (drawn - garrison) / distance);
};
exports.flipChance = flipChance;
/** The chance that `city` goes over to `rival` this turn. */
const chanceOfFlip = (city, rival, game) => {
    var _a, _b, _c;
    const owner = city.player(), ours = (0, exports.capitalOf)(owner, game), theirs = (0, exports.capitalOf)(rival, game);
    if (ours === city || theirs === null) {
        return 0;
    }
    const people = game.extension(Foreigners_1.foreigners).of(city, rival), owners = game.extension(TileOwner_1.tileOwners), citizens = (_a = people === null || people === void 0 ? void 0 : people.citizens()) !== null && _a !== void 0 ? _a : 0, tiles = city
        .tiles()
        .entries()
        .filter((tile) => owners.ownerOf(tile) === rival).length;
    // Most cities, most turns: nothing of the rival's is near.
    if (citizens === 0 && tiles === 0) {
        return 0;
    }
    return (0, exports.flipChance)({
        citizens,
        resisting: (_b = people === null || people === void 0 ? void 0 : people.resisting()) !== null && _b !== void 0 ? _b : 0,
        tiles,
        moreCultureHere: ((_c = people === null || people === void 0 ? void 0 : people.culture()) !== null && _c !== void 0 ? _c : 0) > (0, borders_1.cultureOf)(city, game),
        mood: (0, cityStatus_1.civilDisorder)(city, game.pendingEffects) !== null
            ? 'disorder'
            : (0, cityStatus_1.leaderCelebration)(city, game.pendingEffects) !== null
                ? 'celebrating'
                : 'calm',
        theirCulture: (0, standing_1.empireCulture)(rival, game),
        ourCulture: (0, standing_1.empireCulture)(owner, game),
        garrison: (0, exports.garrisonOf)(city, game).length,
        toTheirCapital: (0, civ1Distance_1.civ1Distance)(theirs.tile(), city.tile()),
        toOurCapital: ours === null ? 1 : (0, civ1Distance_1.civ1Distance)(ours.tile(), city.tile()),
    });
};
exports.chanceOfFlip = chanceOfFlip;
exports.default = exports.chanceOfFlip;
//# sourceMappingURL=flips.js.map