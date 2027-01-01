"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.sendAgent = exports.chanceOfSuccess = exports.canSendAgent = exports.citiesFor = exports.agentAgainst = void 0;
const missions_1 = require("./missions");
const Interactions_1 = require("../../diplomacy/Interactions");
const standing_1 = require("../../diplomacy/lib/standing");
const agents_1 = require("./agents");
const propaganda_1 = require("./propaganda");
const CityStrain_1 = require("../../city-orders/CityStrain");
const City_1 = require("@civ-clone/core-city/City");
const Embassy_1 = require("@civ-clone/base-unit-action-establish-embassy/Embassy");
const Yields_1 = require("../../city/Yields");
const PlantedSpy_1 = require("../Records/PlantedSpy");
const Revolt_1 = require("@civ-clone/base-territory/Revolt");
const SpiesWatchedFor_1 = require("../Records/SpiesWatchedFor");
const Advances_1 = require("../../science/Advances");
const canGainCity_1 = require("@civ-clone/core-city/lib/canGainCity");
const flips_1 = require("../../culture/lib/flips");
const declareWar_1 = require("../../diplomacy/lib/declareWar");
const registerRules_1 = require("../../diplomacy/registerRules");
const embassy_1 = require("@civ-clone/base-diplomacy/lib/embassy");
const isBarbarian_1 = require("@civ-clone/base-civilization-barbarian/isBarbarian");
const isHuman_1 = require("../../difficulty/isHuman");
const price_1 = require("./price");
const plans_1 = require("./plans");
const buildings_1 = require("../../city-improvement/lib/buildings");
const attitude_1 = require("../../diplomacy/lib/attitude");
const smallWonderTable_1 = require("../../wonder/smallWonderTable");
const SmallWonders_1 = require("../../wonder/SmallWonders");
const wouldGoToWar_1 = require("../../diplomacy/lib/wouldGoToWar");
const agency = smallWonderTable_1.smallWonderTable.find(({ building }) => building === SmallWonders_1.IntelligenceAgency);
const goldOf = (player, { playerTreasuries }) => playerTreasuries.getByPlayerAndType(player, Yields_1.Gold);
const haveMet = (player, other, { interactions }) => interactions
    .getByPlayers(player, other)
    .some((interaction) => interaction instanceof Interactions_1.Contact);
const advancesToSteal = (player, rival, { playerResearch }) => {
    const theirs = playerResearch.getByPlayer(rival);
    return playerResearch
        .getByPlayer(player)
        .available()
        .filter((advance) => !advance.repeatable && theirs.completed(advance));
};
/**
 * Who `player` has to send against `rival`: a spy, if one is planted, war or no war, or else a diplomat, where there is an
 *  embassy that a war hasn't closed.
 */
const agentAgainst = (player, rival, game) => (0, agents_1.spyOf)(player, rival, game) !== null
    ? 'spy'
    : (0, embassy_1.hasOwnEmbassy)({ interactionRegistry: game.interactions }, player, rival) && !(0, standing_1.atWar)((0, registerRules_1.dependenciesOf)(game), player, rival)
        ? 'diplomat'
        : null;
exports.agentAgainst = agentAgainst;
/** Whether `player` has a use for `mission` in `city`, of all it could be sent to. */
const isOfUse = ({ name }, city, player, game) => {
    const rival = city.player();
    switch (name) {
        case 'plant-spy':
            return ((0, buildings_1.playerHas)(player, agency, game) !== null &&
                (0, agents_1.watchFor)(player, rival, game) === null);
        case 'steal-technology':
            return advancesToSteal(player, rival, game).length > 0;
        case 'propaganda':
            return !(0, propaganda_1.isImmune)(rival, game) && (0, canGainCity_1.canGainCity)(city, player, game.rules);
        case 'sabotage':
            return game.cityBuilds.getByCity(city).progress().value() > 0;
        default:
            return true;
    }
};
/** Where `player` can have `mission` done against `rival`: the cities it knows of, or the capital. None if it can't be. */
const citiesFor = (mission, player, rival, game) => {
    const capital = (0, flips_1.capitalOf)(rival, game);
    if (player === rival ||
        (0, isBarbarian_1.default)(player) ||
        (0, isBarbarian_1.default)(rival) ||
        capital === null ||
        // Embassies, spies and gold all outlive a defeat.
        !game.players.includes(player) ||
        !game.players.includes(rival) ||
        !haveMet(player, rival, game)) {
        return [];
    }
    if (mission.name === 'embassy') {
        return !(0, embassy_1.hasOwnEmbassy)({ interactionRegistry: game.interactions }, player, rival) &&
            !(0, standing_1.atWar)((0, registerRules_1.dependenciesOf)(game), player, rival) &&
            game.playerResearch.getByPlayer(player).completed(Advances_1.Writing)
            ? [capital]
            : [];
    }
    const agent = (0, exports.agentAgainst)(player, rival, game);
    if (agent === null || !mission.by.includes(agent)) {
        return [];
    }
    const known = game.playerWorlds.getByPlayer(player);
    return (mission.inCity
        ? game.cities
            .getByPlayer(rival)
            .filter((city) => !city.destroyed() && known.includes(city.tile()))
        : [capital]).filter((city) => isOfUse(mission, city, player, game));
};
exports.citiesFor = citiesFor;
/** Whether `player` can have anything at all done against `rival`. */
const canSendAgent = (player, rival, game) => missions_1.missionTable.some((mission) => (0, exports.citiesFor)(mission, player, rival, game).length > 0);
exports.canSendAgent = canSendAgent;
/** The chance, in percent, that a mission does what it is for; `null` where that depends on more than the agent. */
const chanceOfSuccess = (mission, player, rival, caution, game) => {
    var _a;
    return mission.name === 'propaganda'
        ? null
        : mission.name === 'plant-spy'
            ? missions_1.CHANCE_TO_PLANT
            : mission.risky
                ? ((0, missions_1.chanceOfGettingAway)((_a = (0, exports.agentAgainst)(player, rival, game)) !== null && _a !== void 0 ? _a : 'diplomat', (0, agents_1.hasVeteranSpies)(player, game), caution) *
                    missions_1.CHANCE_IF_UNSEEN) /
                    100
                : 100;
};
exports.chanceOfSuccess = chanceOfSuccess;
/** What is done, by an agent that wasn't caught. Whether it came to anything, and what was stolen. */
const carryOut = (mission, city, player, game) => {
    const rival = city.player(), records = [game.rules, game.turn];
    switch (mission) {
        case 'embassy':
            game.interactions.register(new Embassy_1.default(player, rival, ...records));
            // It's there, so it can be seen, and sent to.
            if (!game.playerWorlds.getByPlayer(player).includes(city.tile())) {
                game.playerWorlds.getByPlayer(player).register(city.tile());
            }
            break;
        case 'plant-spy':
            game.interactions.register(new PlantedSpy_1.default(player, rival, ...records));
            break;
        case 'steal-technology': {
            const advances = advancesToSteal(player, rival, game), advance = advances[Math.floor(game.rng() * advances.length)];
            game.playerResearch.getByPlayer(player).addAdvance(advance);
            return { succeeded: true, advance };
        }
        case 'steal-map': {
            const map = game.playerWorlds.getByPlayer(player);
            map.register(...game.playerWorlds
                .getByPlayer(rival)
                .tiles()
                .map((playerTile) => playerTile.tile())
                .filter((tile) => !map.includes(tile)));
            break;
        }
        case 'steal-plans':
            (0, plans_1.notePlans)(player, rival, game);
            break;
        case 'sabotage': {
            const progress = game.cityBuilds.getByCity(city).progress();
            progress.set(Math.floor(progress.value() / 2));
            break;
        }
        case 'propaganda': {
            const citizens = (0, propaganda_1.wonOver)(city, player, game), succeeded = (0, propaganda_1.isEnough)(citizens, city, game);
            if (succeeded) {
                city.capture(player, new Revolt_1.Revolt());
            }
            else if (citizens > 0) {
                game.extension(CityStrain_1.cityStrains).forCity(city).sway(citizens, CityStrain_1.TURNS_SWAYED);
            }
            return { succeeded };
        }
        case 'expose-spy': {
            const spy = (0, agents_1.spyOf)(rival, player, game);
            if (spy !== null) {
                game.interactions.unregister(spy);
            }
            return { succeeded: spy !== null };
        }
    }
    return { succeeded: true };
};
/** An agent of `player`'s is caught: `rival` thinks the worse of them, and may go to war over it. Whether it does. */
const caughtBy = (rival, player, game) => {
    const spy = (0, agents_1.spyOf)(player, rival, game), dependencies = (0, registerRules_1.dependenciesOf)(game);
    if (spy !== null) {
        game.interactions.unregister(spy);
    }
    (0, attitude_1.remember)(game, rival, player, 'agent-caught', 4);
    (0, attitude_1.remember)(game, rival, player, 'agents-ever-caught', 1);
    if ((0, isHuman_1.default)(rival, game.clients) ||
        (0, standing_1.atWar)(dependencies, rival, player) ||
        !(0, wouldGoToWar_1.default)(dependencies, rival, player)) {
        return false;
    }
    (0, declareWar_1.declareWar)(dependencies, rival, player);
    return true;
};
/**
 * Has `player`'s agent carry out a mission in `city`, and pays for it. Everything is checked here, whoever asks: `null` if
 *  there is no such mission to be had there, or not the gold for it. All but whose turn it is, as for any other order: that's
 *  for whoever takes them. Its event says all of how it went, for the one who sent the agent: the rival only knows of one
 *  that was `caught`.
 */
const sendAgent = (player, name, city, caution, game) => {
    var _a;
    if (!(city instanceof City_1.default) || !missions_1.cautions.includes(caution)) {
        return null;
    }
    const mission = (0, missions_1.missionEntry)(name), rival = city.player();
    if (mission === null ||
        !(0, exports.citiesFor)(mission, player, rival, game).includes(city)) {
        return null;
    }
    const gold = (0, price_1.missionPrice)(mission, city, player, caution, game), treasury = goldOf(player, game);
    // Not `<`, which nothing that isn't a number is.
    if (!(treasury.value() >= gold)) {
        return null;
    }
    const agent = (_a = (0, exports.agentAgainst)(player, rival, game)) !== null && _a !== void 0 ? _a : 'diplomat', 
    // The study has nobody who is caught succeed, where the manual has the two apart.
    caught = mission.name === 'plant-spy'
        ? game.rng() * 100 >= missions_1.CHANCE_TO_PLANT
        : mission.risky === true &&
            game.rng() * 100 >=
                (0, missions_1.chanceOfGettingAway)(agent, (0, agents_1.hasVeteranSpies)(player, game), caution);
    treasury.subtract(gold);
    const done = !caught && (!mission.risky || game.rng() * 100 < missions_1.CHANCE_IF_UNSEEN)
        ? carryOut(mission.name, city, player, game)
        : { succeeded: false }, outcome = {
        mission: mission.name,
        city,
        caught,
        gold,
        ...done,
    };
    if (caught) {
        if (mission.name === 'plant-spy') {
            game.interactions.register(new SpiesWatchedFor_1.default(player, rival, game.rules, game.turn));
        }
        outcome.war = caughtBy(rival, player, game);
    }
    game.engine.emit('player:agent-sent', player, rival, outcome);
    return outcome;
};
exports.sendAgent = sendAgent;
exports.default = exports.sendAgent;
//# sourceMappingURL=orders.js.map