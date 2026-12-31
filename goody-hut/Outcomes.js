"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.RegionMap = exports.City = exports.AbandonedVillage = exports.Unit = exports.Nomads = exports.Gold = exports.Barbarians = exports.Advance = void 0;
const PlayerWorldRegistry_1 = require("@civ-clone/core-player-world/PlayerWorldRegistry");
const RuleRegistry_1 = require("@civ-clone/core-rule/RuleRegistry");
const Action_1 = require("@civ-clone/core-goody-hut/Action");
const City_1 = require("@civ-clone/base-goody-hut-city/City");
const villageTable_1 = require("./villageTable");
var Advance_1 = require("@civ-clone/base-goody-hut-advance/Advance");
Object.defineProperty(exports, "Advance", { enumerable: true, get: function () { return Advance_1.Advance; } });
var Barbarians_1 = require("@civ-clone/base-goody-hut-barbarians/Barbarians");
Object.defineProperty(exports, "Barbarians", { enumerable: true, get: function () { return Barbarians_1.Barbarians; } });
var Gold_1 = require("@civ-clone/base-goody-hut-gold/Gold");
Object.defineProperty(exports, "Gold", { enumerable: true, get: function () { return Gold_1.Gold; } });
var Nomads_1 = require("@civ-clone/base-goody-hut-nomads/Nomads");
Object.defineProperty(exports, "Nomads", { enumerable: true, get: function () { return Nomads_1.Nomads; } });
var Unit_1 = require("@civ-clone/base-goody-hut-unit/Unit");
Object.defineProperty(exports, "Unit", { enumerable: true, get: function () { return Unit_1.Unit; } });
/** Nobody has lived there for a long time. */
class AbandonedVillage extends Action_1.default {
}
exports.AbandonedVillage = AbandonedVillage;
/** The villagers settle as one of the player's cities, by their game's rules. */
class City extends City_1.City {
    constructor(goodyHut, unit, cityRegistry, ruleRegistry = RuleRegistry_1.instance) {
        super(goodyHut, unit, cityRegistry);
        this._ruleRegistry = ruleRegistry;
    }
    perform(ruleRegistry = this._ruleRegistry) {
        super.perform(ruleRegistry);
    }
}
exports.City = City;
City.transient = ['_ruleRegistry'];
/** The villagers show the player the land around. */
class RegionMap extends Action_1.default {
    constructor(goodyHut, unit, playerWorldRegistry = PlayerWorldRegistry_1.instance) {
        super(goodyHut, unit);
        this._playerWorldRegistry = playerWorldRegistry;
    }
    perform() {
        const playerWorld = this._playerWorldRegistry.getByPlayer(this.unit().player());
        playerWorld.register(...this.goodyHut()
            .tile()
            .getSurroundingArea(villageTable_1.MAP_RADIUS)
            .entries()
            .filter((tile) => !playerWorld.includes(tile)));
    }
}
exports.RegionMap = RegionMap;
RegionMap.transient = ['_playerWorldRegistry'];
//# sourceMappingURL=Outcomes.js.map