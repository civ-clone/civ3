"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.draft = exports.canDraft = exports.draftable = exports.SMALLEST = void 0;
const UnitImprovements_1 = require("../../unit/UnitImprovements");
const CityStrain_1 = require("../CityStrain");
const Foreigners_1 = require("../../culture/Foreigners");
const governmentOf_1 = require("../../government/lib/governmentOf");
const hurry_1 = require("./hurry");
const unitTable_1 = require("../../unit/unitTable");
/** How many citizens a city needs to draft one: more than a town has. */
exports.SMALLEST = 7;
const kinds = unitTable_1.unitTable.filter(({ abilities }) => abilities === null || abilities === void 0 ? void 0 : abilities.includes('draftable'));
/** The best unit `city` could build that can be drafted: the best defender, then the best attacker. */
const draftable = (city, { cityBuilds, playerResearch }) => {
    var _a;
    const research = playerResearch.getByPlayer(city.player());
    // Cheaper than all a city could build, and mostly the end of it.
    if (!kinds.some(({ advance }) => advance === undefined || research.completed(advance))) {
        return null;
    }
    const [best] = cityBuilds
        .getByCity(city)
        .available()
        .map((buildItem) => (0, unitTable_1.unitEntry)(buildItem.item()))
        .filter((entry) => { var _a; return (_a = entry === null || entry === void 0 ? void 0 : entry.abilities) === null || _a === void 0 ? void 0 : _a.includes('draftable'); })
        .sort((a, b) => b.defence - a.defence || b.attack - a.attack || a.cost - b.cost);
    return (_a = best === null || best === void 0 ? void 0 : best.unit) !== null && _a !== void 0 ? _a : null;
};
exports.draftable = draftable;
/** What `city` would draft now, or `null`: only so many each turn, by its government, and of its owner's own people. */
const canDraft = (city, game) => {
    const size = game.cityGrowth.getByCity(city).size();
    if (size < exports.SMALLEST || !(0, hurry_1.obeys)(city, game)) {
        return null;
    }
    const strain = game.extension(CityStrain_1.cityStrains).getByCity(city), drafted = (strain === null || strain === void 0 ? void 0 : strain.draftedOn()) === game.turn.value() ? strain.draftedThen() : 0, others = game
        .extension(Foreigners_1.foreigners)
        .getByCity(city)
        .filter((entry) => entry.player() !== city.player())
        .reduce((total, entry) => total + entry.citizens(), 0);
    return drafted < (0, governmentOf_1.default)(city.player(), game).draft && others < size
        ? (0, exports.draftable)(city, game)
        : null;
};
exports.canDraft = canDraft;
/** One citizen becomes a conscript, which can't move this turn. */
const draft = (city, game) => {
    const UnitType = (0, exports.canDraft)(city, game);
    if (UnitType === null) {
        return null;
    }
    const unit = new UnitType(city, city.player(), city.tile(), game.rules);
    // Barracks train nobody who is only taken off the street.
    game.unitImprovements.unregister(...game.unitImprovements
        .getByUnit(unit)
        .filter((improvement) => improvement instanceof UnitImprovements_1.Veteran || improvement instanceof UnitImprovements_1.Elite));
    game.unitImprovements.register(new UnitImprovements_1.Conscript(unit));
    unit.moves().set(0);
    unit.setActive(false);
    game
        .extension(CityStrain_1.cityStrains)
        .forCity(city)
        .draft(game.turn.value(), CityStrain_1.TURNS_A_CITIZEN);
    game.cityGrowth.getByCity(city).shrink(unit);
    game.engine.emit('city:drafted', city, unit);
    return unit;
};
exports.draft = draft;
exports.default = exports.draft;
//# sourceMappingURL=draft.js.map