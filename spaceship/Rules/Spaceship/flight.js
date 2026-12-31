"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const Active_1 = require("@civ-clone/core-spaceship/Rules/Active");
const Built_1 = require("@civ-clone/core-spaceship/Rules/Built");
const ChanceOfSuccess_1 = require("@civ-clone/core-spaceship/Rules/ChanceOfSuccess");
const ChooseSlot_1 = require("@civ-clone/core-spaceship/Rules/ChooseSlot");
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const FlightTime_1 = require("@civ-clone/core-spaceship/Rules/FlightTime");
const Priorities_1 = require("@civ-clone/core-rule/Priorities");
const Landed_1 = require("@civ-clone/core-spaceship/Rules/Landed");
const Launchable_1 = require("@civ-clone/core-spaceship/Rules/Launchable");
const Lost_1 = require("@civ-clone/core-spaceship/Rules/Lost");
const ship_1 = require("../../lib/ship");
const slotFor = (part, layout) => layout.slots().find((slot) => slot.empty() && slot.accepts(part));
/** Every part counts, the ship flies only with all of them, and then nothing can stop it: it is there at once. */
const getRules = ({ engine }) => [
    new Active_1.default('civ3-spaceship:spaceship/active', new Effect_1.default((slot) => slot.part() !== null)),
    new ChooseSlot_1.default('civ3-spaceship:spaceship/choose-slot', new Criterion_1.default((part, layout) => slotFor(part, layout) !== undefined), new Effect_1.default((part, layout) => slotFor(part, layout))),
    new Launchable_1.default('civ3-spaceship:spaceship/launchable', new Effect_1.default((spaceship) => (0, ship_1.isComplete)(spaceship))),
    new ChanceOfSuccess_1.default('civ3-spaceship:spaceship/chance-of-success', new Effect_1.default((spaceship) => ((0, ship_1.isComplete)(spaceship) ? 1 : 0))),
    new FlightTime_1.default('civ3-spaceship:spaceship/flight-time', new Effect_1.default(() => 0)),
    new Built_1.default('civ3-spaceship:spaceship/built/emit', new Effect_1.default((part, spaceship) => {
        engine.emit('player:spaceship:part-built', spaceship.player());
    })),
    // Told of before the game ends for it.
    new Landed_1.default('civ3-spaceship:spaceship/landed/emit', new Priorities_1.High(), new Effect_1.default((spaceship) => {
        engine.emit('player:spaceship:landed', spaceship.player());
    })),
    new Lost_1.default('civ3-spaceship:spaceship/lost/emit', new Effect_1.default((spaceship) => {
        engine.emit('player:spaceship:lost', spaceship.player(), spaceship.launched() !== false);
    })),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=flight.js.map