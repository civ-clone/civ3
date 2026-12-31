"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = exports.MOST_INTEREST = exports.MADE_UNIT = void 0;
const Description_1 = require("@civ-clone/core-rule/Description");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const Yields_1 = require("../../../city/Yields");
const core_pending_effect_1 = require("@civ-clone/core-pending-effect");
const TurnStart_1 = require("@civ-clone/core-player/Rules/TurnStart");
const deriveBuildRules_1 = require("../../../city/lib/deriveBuildRules");
const buildings_1 = require("../../../city-improvement/lib/buildings");
/** Kept in the save for each Wonder that makes units: the turn it last did. */
exports.MADE_UNIT = 'civ3-wonder:made-unit';
/** The most Wall Street earns in a turn. */
exports.MOST_INTEREST = 50;
/** What the Wonders in `table` do each turn: make units, and earn on the treasury. */
const getRules = (table, game) => {
    game.pendingEffects.handler(exports.MADE_UNIT, () => { });
    const has = (0, deriveBuildRules_1.cityHas)(game);
    const lastMade = (wonder) => {
        const known = game.pendingEffects
            .getByTarget(wonder)
            .find((effect) => effect.handler() === exports.MADE_UNIT);
        if (known !== undefined) {
            return known;
        }
        const effect = new core_pending_effect_1.PendingEffect(exports.MADE_UNIT, wonder, {
            turn: String(game.turn.value()),
        });
        game.pendingEffects.register(effect);
        return effect;
    };
    return [
        ...table
            .filter(({ makes }) => makes !== undefined)
            .map((entry) => {
            const [UnitType, turns] = entry.makes;
            return new TurnStart_1.default(`civ3-wonder:player/turn-start/makes-units/${entry.building.name}`, new Effect_1.default((player) => {
                var _a;
                const wonder = (0, buildings_1.playerHas)(player, entry, game);
                if (wonder === null) {
                    return;
                }
                const made = lastMade(wonder), turn = game.turn.value();
                if (turn - Number(made.data().turn) < turns) {
                    return;
                }
                const city = wonder.city();
                made.setData({ turn: String(turn) });
                // What the Wonder needed to be built, it needs to make them: without it this one is missed.
                if (!((_a = entry.resources) !== null && _a !== void 0 ? _a : []).every((resource) => has(city, resource, 'city'))) {
                    return;
                }
                new UnitType(city, player, city.tile(), game.rules);
            }), new Description_1.default({
                type: 'makes_unit',
                subject: entry.building,
                unit: UnitType,
                value: turns,
            }));
        }),
        ...table
            .filter(({ treasuryPercent }) => treasuryPercent !== undefined)
            .map((entry) => new TurnStart_1.default(`civ3-wonder:player/turn-start/interest/${entry.building.name}`, new Effect_1.default((player) => {
            if ((0, buildings_1.playerHas)(player, entry, game) === null) {
                return;
            }
            const treasury = game.playerTreasuries.getByPlayerAndType(player, Yields_1.Gold);
            treasury.add(Math.min(exports.MOST_INTEREST, Math.floor((treasury.value() * entry.treasuryPercent) / 100)));
        }), new Description_1.default({
            type: 'treasury_percent',
            subject: entry.building,
            yield: Yields_1.Gold,
            value: entry.treasuryPercent / 100,
        }))),
    ];
};
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=turn-start.js.map