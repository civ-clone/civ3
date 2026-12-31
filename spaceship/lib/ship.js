"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.isComplete = exports.hasPart = exports.shipFor = void 0;
const OnePartLayout_1 = require("../OnePartLayout");
const Spaceship_1 = require("@civ-clone/core-spaceship/Spaceship");
const partTable_1 = require("../partTable");
/** The ship `player` is building, begun if there is none. */
const shipFor = (player, game) => {
    const existing = game.spaceships.getActiveByPlayer(player);
    if (existing !== null) {
        return existing;
    }
    const spaceship = new Spaceship_1.default(player, new OnePartLayout_1.default(game.rules), game.rules, game.turn, game.year);
    game.spaceships.register(spaceship);
    return spaceship;
};
exports.shipFor = shipFor;
const hasPart = (spaceship, PartType) => spaceship !== null &&
    spaceship.activeParts().some((part) => part instanceof PartType);
exports.hasPart = hasPart;
const isComplete = (spaceship) => partTable_1.default.every(({ part }) => (0, exports.hasPart)(spaceship, part));
exports.isComplete = isComplete;
//# sourceMappingURL=ship.js.map