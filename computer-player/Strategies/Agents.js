"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Agents = exports.DIPS_INTO = exports.LIKELY = exports.TURNS_BETWEEN = void 0;
const missions_1 = require("../../espionage/lib/missions");
const growth_1 = require("../Rules/Player/growth");
const attitude_1 = require("../../diplomacy/lib/attitude");
const standing_1 = require("../../diplomacy/lib/standing");
const orders_1 = require("../../espionage/lib/orders");
const Agreement_1 = require("@civ-clone/core-agreement/Agreement");
const civilizations_1 = require("@civ-clone/base-game-end/lib/civilizations");
const gold_1 = require("@civ-clone/base-unit-action-upgrade/lib/gold");
const garrison_1 = require("../lib/garrison");
const AfterTurn_1 = require("@civ-clone/core-strategy-ai-client/PlayerActions/AfterTurn");
const Strategy_1 = require("@civ-clone/core-strategy/Strategy");
const Wonder_1 = require("@civ-clone/core-wonder/Wonder");
const registerRules_1 = require("../../diplomacy/registerRules");
const isHuman_1 = require("../../difficulty/isHuman");
const price_1 = require("../../espionage/lib/price");
const propaganda_1 = require("../../espionage/lib/propaganda");
/** How often one that has a use for an agent sends one: once in this many turns, all told. */
exports.TURNS_BETWEEN = 10;
/** How likely each citizen has to be to listen for a city to be worth trying to win over: as many as have to. */
exports.LIKELY = 75;
/** How much of what is otherwise kept back it may spend, though never what the next turn's upkeep takes. */
exports.DIPS_INTO = 0.5;
/**
 * What a computer player does with some of the gold it keeps back, while its cities are guarded if it is at war: opens an embassy with
 *  everybody it can, one a turn. One that is rich enough now and then sends an agent instead, which few are: a theft costs
 *  hundreds. It goes against somebody it is at war with, or whom it doesn't like, isn't weaker than and has no agreement
 *  with, as one who is caught may bring a war. City states neither send any nor are sent any. Ours, as how the original's
 *  decide isn't known.
 */
class Agents extends Strategy_1.default {
    constructor(game) {
        super(game.rules);
        this._game = game;
    }
    handles(action) {
        return (action instanceof AfterTurn_1.default &&
            !(0, isHuman_1.default)(action.player(), this._game.clients));
    }
    attempt(action) {
        var _a, _b, _c;
        if (!this.handles(action)) {
            return false;
        }
        const game = this._game, player = action.player(), cities = game.cities.getByPlayer(player), spare = ((_b = (_a = (0, gold_1.goldOf)(game.playerTreasuries, player)) === null || _a === void 0 ? void 0 : _a.value()) !== null && _b !== void 0 ? _b : 0) -
            Math.max((1 - exports.DIPS_INTO) * (growth_1.RESERVE + growth_1.RESERVE_PER_CITY * cities.length), (0, growth_1.upkeepOf)(player, game));
        // In a war, a city with nobody to hold it has the first call on the gold.
        if (spare <= 0 ||
            (0, civilizations_1.default)([player], game.rules).length === 0 ||
            (this.rivals(player).some((rival) => (0, standing_1.atWar)((0, registerRules_1.dependenciesOf)(game), player, rival)) &&
                cities.some((city) => !(0, garrison_1.isGuarded)(city.tile(), player, game)))) {
            return false;
        }
        const plan = (_c = this.embassy(player, spare)) !== null && _c !== void 0 ? _c : (game.rng() * exports.TURNS_BETWEEN < 1 ? this.mission(player, spare) : null);
        return (plan !== null &&
            (0, orders_1.sendAgent)(player, plan.mission.name, plan.city, plan.caution, game) !==
                null);
    }
    rivals(player) {
        return (0, civilizations_1.default)(this._game.players.entries(), this._game.rules).filter((rival) => rival !== player);
    }
    /** The cheapest embassy there is to open. */
    embassy(player, spare) {
        const mission = (0, missions_1.missionEntry)('embassy'), [cheapest] = this.rivals(player)
            .flatMap((rival) => (0, orders_1.citiesFor)(mission, player, rival, this._game))
            .map((city) => ({ city, price: this.price(mission, city, player) }))
            .filter(({ price }) => price <= spare)
            .sort((a, b) => a.price - b.price);
        return cheapest === undefined
            ? null
            : { mission, city: cheapest.city, caution: 'immediately' };
    }
    /** The first thing there is to do, of what is worth most, against whoever it likes least. */
    mission(player, spare) {
        const game = this._game, dependencies = (0, registerRules_1.dependenciesOf)(game), rivals = this.rivals(player)
            .map((rival) => ({ rival, feels: (0, attitude_1.attitudeOf)(game, player, rival) }))
            .filter(({ feels, rival }) => (0, standing_1.atWar)(dependencies, player, rival) ||
            (['annoyed', 'furious'].includes((0, attitude_1.attitudeLevel)(feels)) &&
                game.extension(Agreement_1.agreements).getByPlayers(player, rival).length ===
                    0 &&
                (0, standing_1.power)(dependencies, player) >= (0, standing_1.power)(dependencies, rival)))
            .sort((a, b) => b.feels - a.feels), 
        // Whether it's worth doing in a city, for what is done in one that is picked.
        worth = [
            ['plant-spy', () => true],
            ['propaganda', (city) => (0, propaganda_1.persuasion)(city, player, game) >= exports.LIKELY],
            ['steal-technology', () => true],
            ['sabotage', (city) => this.isBuildingWonder(city)],
        ];
        for (const { rival } of rivals) {
            for (const [name, isWorthIt] of worth) {
                const mission = (0, missions_1.missionEntry)(name), city = (0, orders_1.citiesFor)(mission, player, rival, game).find(isWorthIt), 
                // As careful as it can afford to be.
                caution = city &&
                    [...missions_1.cautions]
                        .reverse()
                        .find((caution) => this.price(mission, city, player, caution) <= spare);
                if (city && caution) {
                    return { mission, city, caution };
                }
            }
        }
        return null;
    }
    isBuildingWonder(city) {
        var _a;
        const item = (_a = this._game.cityBuilds.getByCity(city).building()) === null || _a === void 0 ? void 0 : _a.item();
        return Object.prototype.isPrototypeOf.call(Wonder_1.default, item);
    }
    price(mission, city, player, caution = 'immediately') {
        return (0, price_1.missionPrice)(mission, city, player, caution, this._game);
    }
}
exports.Agents = Agents;
exports.default = Agents;
//# sourceMappingURL=Agents.js.map