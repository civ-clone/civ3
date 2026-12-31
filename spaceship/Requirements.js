"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.describedRequirements = exports.missingPart = exports.buildRequirements = void 0;
const Requirement_1 = require("@civ-clone/core-requirement/Requirement");
const SmallWonders_1 = require("../wonder/SmallWonders");
const Part_1 = require("@civ-clone/core-spaceship/Part");
const partTable_1 = require("./partTable");
/** The advance and the resources each part needs, as the entries `city/lib/deriveBuildRules` makes rules from. */
exports.buildRequirements = partTable_1.default.flatMap(({ part, advance, resources }) => [
    new Requirement_1.Requirement({
        id: `civ3-spaceship:city/build/requires-advance/${part.name}`,
        subject: part,
        relation: 'requires',
        targets: [advance],
        range: 'player',
    }),
    new Requirement_1.Requirement({
        id: `civ3-spaceship:city/build/requires-resources/${part.name}`,
        subject: part,
        relation: 'requires',
        targets: resources,
        range: 'city',
    }),
]);
exports.missingPart = new Requirement_1.Condition('civ3-spaceship:missing-part');
/** What `Rules/City/build` says of every part, for the Civilopedia and for computer players. */
exports.describedRequirements = [
    new Requirement_1.Requirement({
        id: 'civ3-spaceship:city/build/requires-programme',
        subject: Part_1.default,
        relation: 'requires',
        targets: [SmallWonders_1.ApolloProgramme],
        range: 'player',
    }),
    new Requirement_1.Requirement({
        id: 'civ3-spaceship:city/build/missing-part',
        subject: Part_1.default,
        relation: 'requires',
        targets: [exports.missingPart],
        range: 'player',
    }),
];
exports.default = exports.buildRequirements;
//# sourceMappingURL=Requirements.js.map