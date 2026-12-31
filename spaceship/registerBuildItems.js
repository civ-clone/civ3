"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const AvailableCityBuildItemsRegistry_1 = require("@civ-clone/core-city-build/AvailableCityBuildItemsRegistry");
const partTable_1 = require("./partTable");
AvailableCityBuildItemsRegistry_1.instance.register(...partTable_1.default.map(({ part }) => part));
//# sourceMappingURL=registerBuildItems.js.map