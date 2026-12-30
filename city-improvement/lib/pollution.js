"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.pollutionDescriptions = exports.pollution = void 0;
const size_1 = require("../../city/lib/size");
const TileImprovements_1 = require("../../world/TileImprovements");
const buildings_1 = require("./buildings");
const buildingTable_1 = require("../buildingTable");
/**
 * A city's pollution, which is also the chance in a hundred, each turn, of one of its tiles being polluted: a point
 *  for each citizen past a city's size, and its buildings' own. A Mass Transit System leaves the first at 1 at most, and a
 *  Recycling Center the second.
 */
const pollution = (city, game) => {
    const active = (0, buildings_1.activeBuildings)(city, game), cleaned = (points, kind) => active.some(({ entry }) => entry.cleans === kind)
        ? Math.min(points, 1)
        : points;
    return (cleaned(Math.max(0, game.cityGrowth.getByCity(city).size() - size_1.CITY), 'population') + cleaned((0, buildings_1.sumOf)(active, 'pollution'), 'buildings'));
};
exports.pollution = pollution;
const pollutionDescriptions = () => [
    ...buildingTable_1.buildingTable
        .filter(({ cleans }) => cleans !== undefined)
        .map(({ building, cleans }) => ({
        type: 'pollution_source_removed',
        subject: building,
        source: cleans === 'buildings' ? 'production' : 'population',
    })),
    { type: 'caused_by', subject: TileImprovements_1.Pollution, source: 'production' },
    { type: 'caused_by', subject: TileImprovements_1.Pollution, source: 'population' },
];
exports.pollutionDescriptions = pollutionDescriptions;
exports.default = exports.pollution;
//# sourceMappingURL=pollution.js.map