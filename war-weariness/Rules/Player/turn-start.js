"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const points_1 = require("../../lib/points");
const revolution_1 = require("../../../government/lib/revolution");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const Priorities_1 = require("@civ-clone/core-rule/Priorities");
const TurnStart_1 = require("@civ-clone/core-player/Rules/TurnStart");
const standing_1 = require("../../../diplomacy/lib/standing");
const governmentOf_1 = require("../../../government/lib/governmentOf");
const isBarbarian_1 = require("@civ-clone/base-civilization-barbarian/isBarbarian");
const isHuman_1 = require("../../../difficulty/isHuman");
const TileOwner_1 = require("@civ-clone/core-territory/TileOwner");
const WarWeariness_1 = require("../../WarWeariness");
/** Each turn, wars wear on, or wear off, and one that a Democracy has had enough of brings it down. */
const getRules = (game) => {
    const abroad = (player, rival) => game.units
        .getByPlayer(player)
        .some((unit) => game.extension(TileOwner_1.tileOwners).ownerOf(unit.tile()) === rival);
    return [
        new TurnStart_1.default('civ3-war-weariness:player/turn-start/points', 
        // Before the cities are looked at for unhappiness.
        new Priorities_1.High(), new Effect_1.default((player) => {
            const wars = game.extension(WarWeariness_1.warWeariness);
            // Being on a rival's land counts from the first turn of it, before anything else has happened in the war.
            if ((0, isHuman_1.default)(player, game.clients)) {
                game.players
                    .filter((rival) => rival !== player &&
                    !(0, isBarbarian_1.default)(rival) &&
                    (0, standing_1.atWar)({ interactionRegistry: game.interactions }, player, rival) &&
                    abroad(player, rival))
                    .forEach((rival) => wars.between(player, rival));
            }
            wars.getByPlayer(player).forEach((war) => {
                const rival = war.rival(), atPeace = !(0, standing_1.atWar)({ interactionRegistry: game.interactions }, player, rival), invading = abroad(player, rival);
                war.set((0, points_1.afterTurn)(war.points(), !invading && !abroad(rival, player), atPeace) + (invading && !atPeace ? points_1.POINTS.abroad : 0));
                if (atPeace && war.points() === 0) {
                    wars.unregister(war);
                }
            });
            const playerGovernment = game.playerGovernments.getByPlayer(player);
            if ((0, governmentOf_1.default)(player, game).warWeariness === 'high' &&
                wars
                    .getByPlayer(player)
                    .some((war) => (0, points_1.levelOf)(war.points()) >= points_1.FALLS_AT) &&
                (0, revolution_1.pendingRevolution)(playerGovernment, game.pendingEffects) === null) {
                (0, revolution_1.revolution)(playerGovernment, game.pendingEffects, game.rules, game.turn, 'civil-disorder');
                game.engine.emit('player:government:war-weary', player);
            }
        })),
    ];
};
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=turn-start.js.map