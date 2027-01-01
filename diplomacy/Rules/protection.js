"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const protection_1 = require("../lib/protection");
const AgreementEnded_1 = require("@civ-clone/core-agreement/Rules/AgreementEnded");
const Defeated_1 = require("@civ-clone/core-player/Rules/Defeated");
const MayNegotiate_1 = require("@civ-clone/library-diplomacy/Rules/Player/MayNegotiate");
const isHuman_1 = require("../../difficulty/isHuman");
const BattleFought_1 = require("@civ-clone/base-unit-action-attack/Rules/BattleFought");
const Bombarded_1 = require("../../bombard/Rules/Bombarded");
const Lost_1 = require("@civ-clone/core-city/Rules/Lost");
const Created_1 = require("@civ-clone/core-diplomacy/Rules/Interaction/Created");
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const High_1 = require("@civ-clone/core-rule/Priorities/High");
const Peace_1 = require("@civ-clone/base-diplomacy-declaration-peace/Peace");
const Retreated_1 = require("@civ-clone/base-unit-action-attack/Rules/Retreated");
const Taken_1 = require("../../unit/Rules/Unit/Taken");
const nationality_1 = require("../../unit/lib/nationality");
const TileOwner_1 = require("@civ-clone/core-territory/TileOwner");
const Revolt_1 = require("@civ-clone/base-territory/Revolt");
/** What brings in whoever has a mutual protection pact with somebody: any attack on them at home (`lib/protection`). */
const getRules = (game) => {
    const attacked = (attacker, victim, tile) => {
        if ((0, protection_1.callsForAid)(victim, [tile])) {
            (0, protection_1.comeToAid)(game, attacker, victim);
        }
    }, 
    // As one that hides whose it is can fight without a war, nobody can say who was attacked, or by whom. But for a city.
    battle = (one, other, action) => {
        const attacker = action.unit(), defender = attacker === one ? other : one, tile = action.to();
        if (game.cities.getByTile(tile) !== null ||
            ![attacker, defender].some(nationality_1.hidesNationality)) {
            attacked(attacker.player(), defender.player(), tile);
        }
    };
    return [
        new BattleFought_1.default('civ3-diplomacy:unit/battle-fought/protection', new Effect_1.default((winner, loser, action) => battle(winner, loser, action))),
        // Nor is it one where nobody could defend themselves.
        new Taken_1.default('civ3-diplomacy:unit/taken/protection', new Criterion_1.default((unit, by) => [unit, by].every((one) => !(0, nationality_1.hidesNationality)(one))), new Effect_1.default((unit, by) => attacked(by.player(), unit.player(), unit.tile()))),
        // Which isn't a battle fought, as nobody won.
        new Retreated_1.default('civ3-diplomacy:unit/retreated/protection', new Effect_1.default((unit, from, to, action) => battle(unit, from, action))),
        // Whatever comes of it, and before anything on the tile is lost.
        new Bombarded_1.default('civ3-diplomacy:unit/bombarded/protection', new High_1.default(), new Effect_1.default((unit, tile) => {
            const city = game.cities.getByTile(tile), units = game.units.getByTile(tile), there = [
                ...(city === null ? [] : [city.player()]),
                ...units
                    .filter((other) => !(0, nationality_1.hidesNationality)(other))
                    .map((other) => other.player()),
            ], 
            // With nobody there, it's what they've built that is hit.
            holder = (0, TileOwner_1.holderOf)(tile);
            if (city !== null || !(0, nationality_1.hidesNationality)(unit)) {
                new Set(city === null && units.length === 0 && holder !== null
                    ? [holder]
                    : there).forEach((victim) => attacked(unit.player(), victim, tile));
            }
        })),
        // One with nobody in it falls, or is destroyed, without a battle.
        new Lost_1.default('civ3-diplomacy:city/lost/protection', new Criterion_1.default((city, loser, by, cause) => by !== null && !(0, Revolt_1.isRevolt)(cause)), new Effect_1.default((city, loser, by) => (0, protection_1.comeToAid)(game, by, loser))),
        new Created_1.default('civ3-diplomacy:interaction/created/leaves-war', new Criterion_1.default((interaction) => interaction instanceof Peace_1.default), new Effect_1.default((interaction) => {
            const [player, other] = interaction.players();
            (0, protection_1.leaveWar)(game, player, other);
            (0, protection_1.leaveWar)(game, other, player);
        })),
        // A computer player stays in a war it was called into for as long as its pact asks. A person may still talk one of
        //  them out of it.
        new MayNegotiate_1.default('civ3-diplomacy:player/may-negotiate/keeps-its-pact', new Criterion_1.default((player, other) => ![player, other].some((one) => (0, isHuman_1.default)(one, game.clients)) &&
            ((0, protection_1.isHelpingAgainst)(game, player, other) ||
                (0, protection_1.isHelpingAgainst)(game, other, player))), new Effect_1.default(() => false)),
        new AgreementEnded_1.default('civ3-diplomacy:agreement/ended/forget-aid', new Effect_1.default((agreement) => {
            const [player, other] = agreement.players();
            (0, protection_1.forgetAid)(game, player, other);
        })),
        new Defeated_1.default('civ3-diplomacy:player/defeated/forget-aid', new Effect_1.default((player) => (0, protection_1.forgetEnemy)(game, player))),
    ];
};
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=protection.js.map