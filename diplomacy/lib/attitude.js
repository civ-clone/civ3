"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.rememberStrike = exports.witnesses = exports.attitudeLevel = exports.attitudeOf = exports.attitudeReasons = exports.forget = exports.remembers = exports.remember = exports.attitudeLevels = void 0;
const standing_1 = require("./standing");
const Agreement_1 = require("@civ-clone/core-agreement/Agreement");
const embassy_1 = require("@civ-clone/base-diplomacy/lib/embassy");
const AllianceAgainstTerm_1 = require("@civ-clone/base-deal-term-alliance-against/AllianceAgainstTerm");
const EmbargoTerm_1 = require("@civ-clone/base-deal-term-embargo/EmbargoTerm");
const embargoes_1 = require("@civ-clone/base-deal-term-embargo/embargoes");
const MutualProtectionTerm_1 = require("@civ-clone/base-deal-term-mutual-protection/MutualProtectionTerm");
const ResourceTerm_1 = require("@civ-clone/base-deal-term-resource/ResourceTerm");
const RightOfPassageTerm_1 = require("@civ-clone/base-deal-term-right-of-passage/RightOfPassageTerm");
const AttitudeEntry_1 = require("../Records/AttitudeEntry");
const civilizationTable_1 = require("../../civilization/civilizationTable");
const standing_2 = require("../../culture/lib/standing");
const isBarbarian_1 = require("@civ-clone/base-civilization-barbarian/isBarbarian");
const isHuman_1 = require("../../difficulty/isHuman");
const level_1 = require("../../difficulty/level");
/** The levels, the warmest first, with the most each stands for. */
exports.attitudeLevels = [
    ['gracious', -11],
    ['polite', -1],
    ['cautious', 0],
    ['annoyed', 10],
    ['furious', Infinity],
];
/** What is remembered of what somebody did, by cause. Anything unlisted here just adds up. */
const remembered = {
    'fought-our-enemy': { fades: 1, least: -13 },
    gifts: { fades: 1, least: -10 },
    'agent-caught': { fades: 1 },
    'told-to-leave': { fades: 1, most: 5 },
};
/** What each thing that runs between the two counts for, each for once however many of it there are. */
const ALLIANCE = -2, EMBARGO = -1, EMBARGOED = 10, MUTUAL_PROTECTION = -10, RESOURCE = -5, RIGHT_OF_PASSAGE = -5, TRADE = -1;
/** How a leader's readiness to fight counts, the readiest first, by how hard the game is. */
const aggressionAt = (level) => level < 2
    ? [2, 1, 0, -1, -1]
    : level < 4
        ? [3, 2, 1, 0, -1]
        : [3, 3, 2, 1, 0];
/** The level computer players are to each other as they'd be to a person at. */
const EVEN_LEVEL = 2;
const dependenciesFor = (game) => ({
    gameDifficultyRegistry: game.difficulty,
    interactionRegistry: game.interactions,
    playerGovernmentRegistry: game.playerGovernments,
    playerRegistry: game.players,
    traitRegistry: game.traits,
});
const entriesOf = (game, holder, toward) => game.interactions
    .getByPlayers(holder, toward)
    .filter((interaction) => interaction instanceof AttitudeEntry_1.default && interaction.holder() === holder);
/** `holder` will remember that `toward` did something, for `value`. Barbarians neither remember nor are remembered. */
const remember = (game, holder, toward, cause, value) => {
    var _a, _b, _c, _d, _e;
    if (value === 0 ||
        holder === toward ||
        (0, isBarbarian_1.default)(holder) ||
        (0, isBarbarian_1.default)(toward)) {
        return;
    }
    const entry = entriesOf(game, holder, toward).find((entry) => entry.cause() === cause), total = Math.min((_b = (_a = remembered[cause]) === null || _a === void 0 ? void 0 : _a.most) !== null && _b !== void 0 ? _b : Infinity, Math.max(((_c = entry === null || entry === void 0 ? void 0 : entry.value()) !== null && _c !== void 0 ? _c : 0) + value, (_e = (_d = remembered[cause]) === null || _d === void 0 ? void 0 : _d.least) !== null && _e !== void 0 ? _e : -Infinity));
    if (entry) {
        entry.setValue(total);
        return;
    }
    game.interactions.register(new AttitudeEntry_1.default(holder, toward, cause, total, game.rules, game.turn));
};
exports.remember = remember;
/** Whether `holder` remembers `toward` for `cause`. */
const remembers = (game, holder, toward, cause) => entriesOf(game, holder, toward).some((entry) => entry.cause() === cause);
exports.remembers = remembers;
/** A turn goes by, and what fades of what `holder` remembers does. */
const forget = (game, holder) => game.interactions
    .getByPlayer(holder)
    .filter((interaction) => {
    var _a;
    return interaction instanceof AttitudeEntry_1.default &&
        interaction.holder() === holder &&
        ((_a = remembered[interaction.cause()]) === null || _a === void 0 ? void 0 : _a.fades) !== undefined;
})
    .forEach((entry) => {
    const { fades } = remembered[entry.cause()], left = Math.max(0, Math.abs(entry.value()) - fades);
    if (left === 0) {
        game.interactions.unregister(entry);
        return;
    }
    entry.setValue(Math.sign(entry.value()) * left);
});
exports.forget = forget;
const governmentOf = (game, player) => {
    var _a, _b, _c;
    return (_c = (_b = (_a = game.playerGovernments
        .entries()
        .find((playerGovernment) => playerGovernment.player() === player)) === null || _a === void 0 ? void 0 : _a.current()) === null || _b === void 0 ? void 0 : _b.sourceClass()) !== null && _c !== void 0 ? _c : null;
};
/** What `holder` holds for and against `toward`, everything that counts. */
const attitudeReasons = (game, holder, toward) => {
    const dependencies = dependenciesFor(game), [ours, theirs] = [holder, toward].map((player) => { var _a; return (0, civilizationTable_1.civilizationEntry)((_a = player.civilization()) === null || _a === void 0 ? void 0 : _a.sourceClass()); }), [ourGovernment, theirGovernment] = [holder, toward].map((player) => governmentOf(game, player)), [ourCulture, theirCulture] = [holder, toward].map((player) => (0, standing_2.empireCulture)(player, game)), aggression = aggressionAt((0, isHuman_1.default)(toward, game.clients) ? (0, level_1.levelOf)(game.difficulty) : EVEN_LEVEL)[2 - (0, standing_1.leadership)(dependencies, holder)], running = game
        .extension(Agreement_1.agreements)
        .getByPlayers(holder, toward)
        .flatMap((agreement) => agreement.running()), enemyInCommon = game.players
        .entries()
        .some((third) => third !== holder &&
        third !== toward &&
        (0, standing_1.atWar)(dependencies, holder, third) &&
        (0, standing_1.atWar)(dependencies, toward, third));
    return [
        { cause: 'aggression', value: aggression },
        {
            cause: 'culture-group',
            value: ours && theirs && ours.cultureGroup === theirs.cultureGroup ? -1 : 0,
        },
        {
            cause: 'same-government',
            value: ourGovernment !== null && ourGovernment === theirGovernment ? -1 : 0,
        },
        {
            cause: 'favoured-government',
            value: ours &&
                ourGovernment === ours.favours &&
                theirGovernment === ours.favours
                ? -5
                : 0,
        },
        {
            cause: 'shunned-government',
            value: ours && theirGovernment === ours.shuns ? 4 : 0,
        },
        { cause: 'culture', value: Math.sign(ourCulture - theirCulture) },
        { cause: 'enemy-in-common', value: enemyInCommon ? -3 : 0 },
        {
            cause: 'embassy',
            value: (0, embassy_1.hasEmbassy)({ interactionRegistry: game.interactions, ruleRegistry: game.rules }, toward, holder)
                ? -2
                : 0,
        },
        {
            cause: 'right-of-passage',
            value: running.some((term) => term instanceof RightOfPassageTerm_1.default)
                ? RIGHT_OF_PASSAGE
                : 0,
        },
        {
            cause: 'mutual-protection',
            value: running.some((term) => term instanceof MutualProtectionTerm_1.default)
                ? MUTUAL_PROTECTION
                : 0,
        },
        {
            cause: 'alliance',
            value: running.some((term) => term instanceof AllianceAgainstTerm_1.default)
                ? ALLIANCE
                : 0,
        },
        {
            cause: 'embargo',
            value: running.some((term) => term instanceof EmbargoTerm_1.default) ? EMBARGO : 0,
        },
        {
            cause: 'embargoed-us',
            value: (0, embargoes_1.embargoesOn)(game, toward, holder).length > 0 ? EMBARGOED : 0,
        },
        {
            cause: 'resource',
            value: running.some((term) => term instanceof ResourceTerm_1.default)
                ? RESOURCE
                : 0,
        },
        {
            cause: 'trade',
            value: running.some((term) => !(term instanceof AllianceAgainstTerm_1.default) &&
                !(term instanceof EmbargoTerm_1.default) &&
                !(term instanceof ResourceTerm_1.default) &&
                !(term instanceof RightOfPassageTerm_1.default) &&
                !(term instanceof MutualProtectionTerm_1.default))
                ? TRADE
                : 0,
        },
        ...entriesOf(game, holder, toward).map((entry) => ({
            cause: entry.cause(),
            value: entry.value(),
        })),
    ].filter(({ value }) => value !== 0);
};
exports.attitudeReasons = attitudeReasons;
/** How `holder` feels about `toward`: below 0 the warmer, above it the colder. */
const attitudeOf = (game, holder, toward) => (0, exports.attitudeReasons)(game, holder, toward).reduce((total, { value }) => total + value, 0);
exports.attitudeOf = attitudeOf;
const attitudeLevel = (attitude) => exports.attitudeLevels.find(([, most]) => attitude <= most)[0];
exports.attitudeLevel = attitudeLevel;
/** Everybody else who has met `player`, who hears of what it does. */
const witnesses = (game, player, ...except) => game.players
    .entries()
    .filter((other) => other !== player &&
    !except.includes(other) &&
    (0, standing_1.haveMet)({ interactionRegistry: game.interactions }, player, other));
exports.witnesses = witnesses;
/** `attacker` used a nuclear weapon: those it hit won't forget it, nor will anybody who hears of it. */
const rememberStrike = (game, attacker, struck) => {
    const victims = struck.filter((victim) => !(0, isBarbarian_1.default)(victim));
    if (victims.length === 0) {
        return;
    }
    victims.forEach((victim) => (0, exports.remember)(game, victim, attacker, 'nuclear-strike', 32));
    (0, exports.witnesses)(game, attacker, ...victims).forEach((other) => (0, exports.remember)(game, other, attacker, 'nuclear-strike-on-another', 16));
};
exports.rememberStrike = rememberStrike;
//# sourceMappingURL=attitude.js.map