"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.contentIn = void 0;
const buildings_1 = require("../../city-improvement/lib/buildings");
const doublers = buildings_1.allBuildings.filter(({ doubles }) => doubles !== undefined), helpingElsewhere = buildings_1.allBuildings.filter(({ contentElsewhere }) => contentElsewhere !== undefined);
/**
 * What makes a city's citizens content, and how many: its own buildings, which some Wonders double, and the Wonders its
 *  player has in other cities.
 */
const contentIn = (city, game) => {
    const player = city.player(), elsewhere = helpingElsewhere.flatMap((entry) => {
        const source = (0, buildings_1.playerHas)(player, entry, game);
        return source === null || source.city() === city
            ? []
            : [{ entry, source, given: true }];
    });
    return [
        ...(0, buildings_1.activeBuildings)(city, game)
            .filter(({ entry }) => { var _a; return ((_a = entry.content) !== null && _a !== void 0 ? _a : 0) > 0; })
            .map(({ entry, source }) => [
            source,
            entry.content *
                (doublers.some((doubler) => doubler.doubles === entry.building &&
                    (0, buildings_1.playerHas)(player, doubler, game) !== null)
                    ? 2
                    : 1),
        ]),
        ...(0, buildings_1.reaching)(city, elsewhere, game).map(({ entry, source }) => [
            source,
            entry.contentElsewhere,
        ]),
    ];
};
exports.contentIn = contentIn;
exports.default = exports.contentIn;
//# sourceMappingURL=content.js.map