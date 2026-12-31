"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.seaRange = void 0;
const Advances_1 = require("../../science/Advances");
const Terrains_1 = require("../../world/Terrains");
/**
 * The groups of `ports` joined by water `player`'s trade can cross: the Coast always, the Sea with Astronomy, and the
 *  Ocean with Navigation or Magnetism. Nothing passes a tile that is `closed`, by an enemy's ship.
 */
const seaRange = (ports, player, research, closed = new Set()) => {
    const sea = research.completed(Advances_1.Astronomy), ocean = research.completed(Advances_1.Navigation) || research.completed(Advances_1.Magnetism), sails = (tile) => {
        const terrain = tile.terrain();
        return (!closed.has(tile) &&
            (terrain instanceof Terrains_1.Coast ||
                (sea && terrain instanceof Terrains_1.Sea) ||
                (ocean && terrain instanceof Terrains_1.Ocean)));
    }, portAt = new Map(), seen = new Set(), groups = [];
    ports.forEach((city) => city
        .tile()
        .getNeighbours()
        .filter(sails)
        .forEach((tile) => {
        var _a;
        portAt.set(tile, [...((_a = portAt.get(tile)) !== null && _a !== void 0 ? _a : []), city]);
    }));
    portAt.forEach((_, start) => {
        var _a;
        if (seen.has(start)) {
            return;
        }
        const group = new Set(), queue = [start];
        seen.add(start);
        for (let tile = queue.pop(); tile !== undefined; tile = queue.pop()) {
            (_a = portAt.get(tile)) === null || _a === void 0 ? void 0 : _a.forEach((city) => group.add(city));
            tile.getNeighbours().forEach((next) => {
                if (!seen.has(next) && sails(next)) {
                    seen.add(next);
                    queue.push(next);
                }
            });
        }
        groups.push([...group]);
    });
    return groups;
};
exports.seaRange = seaRange;
exports.default = exports.seaRange;
//# sourceMappingURL=seaRange.js.map