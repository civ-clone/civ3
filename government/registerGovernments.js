"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const governmentTable_1 = require("./governmentTable");
const AvailableGovernmentRegistry_1 = require("@civ-clone/core-government/AvailableGovernmentRegistry");
// `Anarchy` is registered so a game saved during one can name it and be
// loaded. No `Availability` rule matches it, so it's never offered as a
// choice.
AvailableGovernmentRegistry_1.instance.register(...governmentTable_1.default.map(({ government }) => government));
//# sourceMappingURL=registerGovernments.js.map