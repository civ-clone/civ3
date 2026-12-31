"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.register = exports.personalityRules = exports.isMilitary = void 0;
const Scales_1 = require("@civ-clone/base-leader-personality/Scales");
const playerPlace_1 = require("@civ-clone/base-leader-personality/lib/playerPlace");
const LeaderScale_1 = require("@civ-clone/core-civilization/LeaderScale");
const Advances_1 = require("../science/Advances");
const advanceTable_1 = require("../science/advanceTable");
const AdvanceGrade_1 = require("@civ-clone/base-leader-personality/Rules/Player/AdvanceGrade");
const ArmySize_1 = require("@civ-clone/base-leader-personality/Rules/Player/ArmySize");
const OverseasReach_1 = require("@civ-clone/base-leader-personality/Rules/Player/OverseasReach");
const OverseasSettlers_1 = require("@civ-clone/base-leader-personality/Rules/Player/OverseasSettlers");
const SeaAmbition_1 = require("@civ-clone/base-leader-personality/Rules/Player/SeaAmbition");
const AttackConfidence_1 = require("@civ-clone/base-leader-personality/Rules/Player/AttackConfidence");
const BuildWeight_1 = require("@civ-clone/base-leader-personality/Rules/Player/BuildWeight");
const CityImprovement_1 = require("@civ-clone/core-city-improvement/CityImprovement");
const Diplomatic_1 = require("@civ-clone/base-unit-type-diplomatic/Diplomatic");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const Expansion_1 = require("@civ-clone/base-leader-personality/Rules/Player/Expansion");
const HomeGuard_1 = require("@civ-clone/base-leader-personality/Rules/Player/HomeGuard");
const LandCare_1 = require("@civ-clone/base-leader-personality/Rules/Player/LandCare");
const Library_1 = require("@civ-clone/base-city-improvement-library/Library");
const MarchCaution_1 = require("@civ-clone/base-leader-personality/Rules/Player/MarchCaution");
const MilitaryUnhappinessTolerance_1 = require("@civ-clone/base-leader-personality/Rules/Player/MilitaryUnhappinessTolerance");
const NonCombatant_1 = require("@civ-clone/base-unit-trait-non-combatant/NonCombatant");
const PollutionConcern_1 = require("@civ-clone/base-leader-personality/Rules/Player/PollutionConcern");
const ScienceBias_1 = require("@civ-clone/base-leader-personality/Rules/Player/ScienceBias");
const Terraforms_1 = require("@civ-clone/base-unit-trait-terraforms/Terraforms");
const WantedAdvances_1 = require("@civ-clone/base-leader-personality/Rules/Player/WantedAdvances");
const Unit_1 = require("@civ-clone/core-unit/Unit");
const University_1 = require("@civ-clone/base-city-improvement-university/University");
const WarStrain_1 = require("@civ-clone/base-leader-personality/Rules/Player/WarStrain");
const Wonder_1 = require("@civ-clone/core-wonder/Wonder");
const Worker_1 = require("@civ-clone/base-unit-type-worker/Worker");
const AdvanceGrades_1 = require("./AdvanceGrades");
const traits_1 = require("@civ-clone/core-unit/traits");
const byPlace_1 = require("@civ-clone/base-leader-personality/lib/byPlace");
const Personality_1 = require("@civ-clone/base-leader-personality/Personality");
const registerPersonalities_1 = require("@civ-clone/base-leader-personality/registerPersonalities");
// What a city builds for science.
const forScience = [Library_1.Library, University_1.University];
const isImprovement = (item) => Object.prototype.isPrototypeOf.call(CityImprovement_1.default, item) &&
    !Object.prototype.isPrototypeOf.call(Wonder_1.default, item);
// A unit built to fight: not Settlers or another worker (`Terraforms`), and not a Diplomat or Caravan (`NonCombatant`),
//  as `ruleRegistry`, the game's rules, declare them. A build item is a class, which has no rules of its own to ask.
//  Without them, the `Worker` and `Diplomatic` classes, as before unit traits: never another registry, which would
//  silently find no traits and count Settlers as military.
const isMilitary = (item, ruleRegistry) => Object.prototype.isPrototypeOf.call(Unit_1.default, item) &&
    (ruleRegistry === undefined
        ? !Object.prototype.isPrototypeOf.call(Worker_1.default, item) &&
            !Object.prototype.isPrototypeOf.call(Diplomatic_1.default, item)
        : !(0, traits_1.hasTrait)(item, Terraforms_1.default, ruleRegistry) &&
            !(0, traits_1.hasTrait)(item, NonCombatant_1.default, ruleRegistry));
exports.isMilitary = isMilitary;
const gradesByAdvance = new Map(AdvanceGrades_1.default.map(([AdvanceType, base, ideology]) => [
    AdvanceType,
    [base, ideology],
]));
/**
 * The rules for the leaders' traits in `traitRegistry`. `ruleRegistry`, the game's rules, says which build items are
 *  military units, by their unit traits; without it, by their classes.
 */
const personalityRules = (traitRegistry, ruleRegistry, personalityRegistry) => {
    const place = (0, byPlace_1.placeReader)(traitRegistry, undefined, personalityRegistry), ideology = (player) => 0 - place(player, LeaderScale_1.MilitarismScale), mood = (player) => place(player, LeaderScale_1.AggressionScale), 
    // Each behaviour goes by a scale of its own, which follows one of those three until a player is given a place on
    //  it (base-leader-personality's `Scales`): the original's leaders, and a player moved only on the three, get
    //  the same numbers as before, to the last bit.
    learning = (player) => place(player, Scales_1.LearningScale), building = (player) => place(player, Scales_1.BuildingScale), 
    // War weariness runs the other way from what its rule asks, how much a leader tolerates; `0 -` as below.
    tolerance = (player) => 0 - place(player, Scales_1.WarWearinessScale), settling = (player) => place(player, Scales_1.SettlingScale), seafaring = (player) => place(player, Scales_1.SeafaringScale), boldness = (player) => place(player, Scales_1.BoldnessScale), 
    // The army's scale runs the other way from Ideology; `0 -` so that the middle is 0, not −0.
    peaceable = (player) => 0 - place(player, Scales_1.ArmyScale), 
    // Pollution goes by two scales at once, which one place can't stand for exactly: a player's own, or `null`.
    stewardship = (player) => (0, playerPlace_1.ownPlace)(player, Scales_1.StewardshipScale, personalityRegistry);
    return [
        new ScienceBias_1.default(new Effect_1.default((player) => learning(player))),
        new MilitaryUnhappinessTolerance_1.default(new Effect_1.default((player) => tolerance(player))),
        // Every advance but the ones that only add to the score, as an era ends only once its advances are known.
        new WantedAdvances_1.default(new Effect_1.default(() => advanceTable_1.advanceTable
            .map(({ advance }) => advance)
            .filter((AdvanceType) => AdvanceType !== Advances_1.FutureTechnology))),
        new Expansion_1.default(new Effect_1.default((player) => (0, byPlace_1.default)(settling(player), 1 / 3, 1, 5 / 3))),
        new Expansion_1.default(new Effect_1.default((player) => 6 / (6 - ideology(player)))),
        new BuildWeight_1.default(new Effect_1.default((player, item) => isImprovement(item)
            ? (building(player) + 3) / 3
            : (0, exports.isMilitary)(item, ruleRegistry)
                ? (3 - building(player)) / 3
                : 1)),
        new AdvanceGrade_1.default(new Effect_1.default((player, AdvanceType) => { var _a, _b; return (_b = (_a = gradesByAdvance.get(AdvanceType)) === null || _a === void 0 ? void 0 : _a[0]) !== null && _b !== void 0 ? _b : 0; })),
        new AdvanceGrade_1.default(new Effect_1.default((player, AdvanceType) => { var _a, _b; return learning(player) * ((_b = (_a = gradesByAdvance.get(AdvanceType)) === null || _a === void 0 ? void 0 : _a[1]) !== null && _b !== void 0 ? _b : 0); })),
        new AttackConfidence_1.default(new Effect_1.default((player) => (0, byPlace_1.default)(boldness(player), 0.9, 1, 1.25))),
        new OverseasSettlers_1.default(new Effect_1.default((player) => (0, byPlace_1.default)(seafaring(player), 0, 0, 0.5))),
        // Learning also shows in what cities build first: what makes science counts for twice as much to a scholarly leader,
        //  and half as much to one who cares little for it.
        new BuildWeight_1.default(new Effect_1.default((player, item) => forScience.includes(item) ? (0, byPlace_1.default)(learning(player), 0.5, 1, 2) : 1)),
        // War weariness: a leader placed above the middle of its scale has fewer attackers out
        //  at once, at its end one for each eight cities. Only one given a place of its own: the original's weary leaders
        //  are its Militaristic ones, who mind no more than which government suits them.
        new WarStrain_1.default(new Effect_1.default((player) => {
            var _a;
            return (0, byPlace_1.default)((_a = (0, playerPlace_1.ownPlace)(player, Scales_1.WarWearinessScale, personalityRegistry)) !== null && _a !== void 0 ? _a : 0, 0, 0, 8);
        })),
        // The land: a leader who looks after it keeps twice the workers improving it, and a
        //  careless one half as many.
        new LandCare_1.default(new Effect_1.default((player) => (0, byPlace_1.default)(place(player, Scales_1.StewardshipScale), 0.5, 1, 2))),
        // Marching: a cautious leader marches only on the cities of a player it's a match for.
        //  The rest, like every leader before, march on whoever is nearest.
        new MarchCaution_1.default(new Effect_1.default((player) => (0, byPlace_1.default)(boldness(player), 1, 0, 0))),
        // The home guard: a cautious leader keeps half as many defenders again in its cities, and a bold one half as many,
        //  with the rest free to fight.
        new HomeGuard_1.default(new Effect_1.default((player) => (0, byPlace_1.default)(boldness(player), 1.5, 1, 0.5))),
        // And once home is full, a leader who stays ashore settles overseas from only a quarter of its cities
        //; everyone else's go from them all.
        new OverseasReach_1.default(new Effect_1.default((player) => (0, byPlace_1.default)(seafaring(player), 0.25, 1, 1))),
        new SeaAmbition_1.default(new Effect_1.default((player) => (0, byPlace_1.default)(seafaring(player), 0.5, 1, 1.5))),
        new ArmySize_1.default(new Effect_1.default((player, rival) => rival === null
            ? (0, byPlace_1.default)(peaceable(player), 1, 1, 0.5)
            : (0, byPlace_1.default)(peaceable(player), 2, 1, 1))),
        new PollutionConcern_1.default(new Effect_1.default((player) => {
            const own = stewardship(player);
            return own === null
                ? (0, byPlace_1.default)(ideology(player), 0.75, 1, 1.5)
                : (0, byPlace_1.default)(own, 0.5625, 1, 1.875);
        })),
        new PollutionConcern_1.default(new Effect_1.default((player) => stewardship(player) === null ? (0, byPlace_1.default)(mood(player), 1.25, 1, 0.75) : 1)),
    ];
};
exports.personalityRules = personalityRules;
const register = (game) => {
    (0, registerPersonalities_1.default)(game);
    game.rules.register(...(0, exports.personalityRules)(game.traits, game.rules, game.extension(Personality_1.personalities)));
};
exports.register = register;
exports.default = exports.register;
//# sourceMappingURL=registerPersonality.js.map