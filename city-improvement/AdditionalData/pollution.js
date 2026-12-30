"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getAdditionalData = void 0;
const pollution_1 = require("../lib/pollution");
const AdditionalData_1 = require("@civ-clone/core-data-object/AdditionalData");
const City_1 = require("@civ-clone/core-city/City");
/** How much the city pollutes, so a renderer can show it without knowing the rule. */
const getAdditionalData = (game) => [
    new AdditionalData_1.default(City_1.default, 'pollution', (city) => (0, pollution_1.pollution)(city, game)),
];
exports.getAdditionalData = getAdditionalData;
exports.default = exports.getAdditionalData;
//# sourceMappingURL=pollution.js.map