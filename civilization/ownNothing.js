"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ownNothing = void 0;
const Civilizations_1 = require("./Civilizations");
const attributes_1 = require("@civ-clone/base-civilization-carthaginian/attributes");
const cityNames_1 = require("@civ-clone/base-civilization-carthaginian/cityNames");
const attributes_2 = require("@civ-clone/base-civilization-celtic/attributes");
const cityNames_2 = require("@civ-clone/base-civilization-celtic/cityNames");
const attributes_3 = require("@civ-clone/base-civilization-persian/attributes");
const cityNames_3 = require("@civ-clone/base-civilization-persian/cityNames");
const attributes_4 = require("@civ-clone/base-civilizations/Portuguese/attributes");
const cityNames_4 = require("@civ-clone/base-civilizations/Portuguese/cityNames");
const attributes_5 = require("@civ-clone/base-civilization-spanish/attributes");
const cityNames_5 = require("@civ-clone/base-civilization-spanish/cityNames");
const attributes_6 = require("@civ-clone/base-civilizations/Sumerian/attributes");
const cityNames_6 = require("@civ-clone/base-civilizations/Sumerian/cityNames");
const unplaced_1 = require("@civ-clone/base-civilizations/unplaced");
/** The civilizations whose packages register no names, colours or cities themselves, with what each would. */
exports.ownNothing = [
    [Civilizations_1.Carthaginian, attributes_1.default, cityNames_1.default],
    [Civilizations_1.Celtic, attributes_2.default, cityNames_2.default],
    [Civilizations_1.Persian, attributes_3.default, cityNames_3.default],
    [Civilizations_1.Portuguese, attributes_4.default, cityNames_4.default],
    [Civilizations_1.Spanish, attributes_5.default, cityNames_5.default],
    [Civilizations_1.Sumerian, attributes_6.default, cityNames_6.default],
    ...unplaced_1.unplacedCivilizations.map(([civilization, , attributes, cityNames]) => [civilization, attributes, cityNames]),
];
exports.default = exports.ownNothing;
//# sourceMappingURL=ownNothing.js.map