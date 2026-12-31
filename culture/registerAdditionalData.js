"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.register = exports.getAdditionalData = exports.cityCulture = void 0;
const AdditionalDataRegistry_1 = require("@civ-clone/core-data-object/AdditionalDataRegistry");
const core_game_1 = require("@civ-clone/core-game");
const borders_1 = require("./lib/borders");
const AdditionalData_1 = require("@civ-clone/core-data-object/AdditionalData");
const City_1 = require("@civ-clone/core-city/City");
const Interactions_1 = require("@civ-clone/library-diplomacy/Interactions");
const Player_1 = require("@civ-clone/core-player/Player");
const PlayerTile_1 = require("@civ-clone/core-player-world/PlayerTile");
const standing_1 = require("./lib/standing");
const Foreigners_1 = require("./Foreigners");
const TileOwner_1 = require("@civ-clone/core-territory/TileOwner");
const cityCulture = (city, game) => {
    const gathered = (0, borders_1.cultureOf)(city, game);
    return {
        gathered,
        next: (0, borders_1.nextExpansion)(gathered),
        foreigners: game
            .extension(Foreigners_1.foreigners)
            .getByCity(city)
            .filter((entry) => entry.citizens() > 0)
            .map((entry) => ({
            player: entry.player(),
            citizens: entry.citizens(),
            resisting: entry.resisting(),
        })),
    };
};
exports.cityCulture = cityCulture;
const getAdditionalData = (game = core_game_1.defaultGame) => [
    new AdditionalData_1.default(City_1.default, 'heritage', (city) => (0, exports.cityCulture)(city, game)),
    new AdditionalData_1.default(Player_1.default, 'culture', (player) => (0, standing_1.empireCulture)(player, game)),
    // Whether the player knows whose land a tile they know is.
    new AdditionalData_1.default(PlayerTile_1.default, 'holderMet', (playerTile) => {
        const player = playerTile.player(), holder = game.extension(TileOwner_1.tileOwners).ownerOf(playerTile.tile());
        return (holder !== null &&
            (holder === player ||
                game.interactions
                    .getByPlayers(player, holder)
                    .some((interaction) => interaction instanceof Interactions_1.Contact)));
    }),
];
exports.getAdditionalData = getAdditionalData;
const register = (game = core_game_1.defaultGame, additionalDataRegistry = AdditionalDataRegistry_1.instance) => additionalDataRegistry.register(...(0, exports.getAdditionalData)(game));
exports.register = register;
// The plugin loader imports each package for this side effect.
(0, exports.register)();
exports.default = exports.register;
//# sourceMappingURL=registerAdditionalData.js.map