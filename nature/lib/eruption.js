"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.stirVolcanoes = exports.erupt = exports.eruptionChance = exports.LAID_WASTE = exports.YEARS_ASLEEP = void 0;
const SmokingVolcano_1 = require("../SmokingVolcano");
const Destroyed_1 = require("@civ-clone/core-unit/Rules/Destroyed");
const Pillaged_1 = require("@civ-clone/core-tile-improvement/Rules/Pillaged");
const TileImprovements_1 = require("../../world/TileImprovements");
const Terrains_1 = require("../../world/Terrains");
const year_1 = require("../../game-year/Rules/Turn/year");
/** How many years a volcano sleeps, taking the rules' number to be that. */
exports.YEARS_ASLEEP = 5000;
/** How likely each tile of land around an eruption is to be laid waste. Ours: no source says how many are. */
exports.LAID_WASTE = 1 / 2;
/** How likely a volcano is to wake in `turn`, by the years that go by in it. */
const eruptionChance = (turn) => ((0, year_1.yearOf)(turn + 1) - (0, year_1.yearOf)(turn)) / exports.YEARS_ASLEEP;
exports.eruptionChance = eruptionChance;
/** Buries what is around `tile`: the units, and all that was built there, under what leaves the land polluted. */
const erupt = (tile, game) => {
    const wasted = tile
        .getNeighbours()
        .filter((next) => next.isLand() &&
        game.cities.getByTile(next) === null &&
        game.rng() < exports.LAID_WASTE);
    [tile, ...wasted].forEach((next) => game.units.getByTile(next).forEach((unit) => {
        if (!unit.destroyed()) {
            game.rules.process(Destroyed_1.default, unit, null);
        }
    }));
    wasted.forEach((next) => {
        game.tileImprovements
            .getByTile(next)
            .filter((improvement) => !(improvement instanceof TileImprovements_1.Pollution))
            .forEach((improvement) => game.rules.process(Pillaged_1.default, next, improvement));
        if (game.tileImprovements.getByTile(next).length === 0) {
            new TileImprovements_1.Pollution(next, game.rules);
        }
    });
    return wasted;
};
exports.erupt = erupt;
/** A turn of the world's volcanoes: those that smoke come nearer to erupting, and others may begin to. */
const stirVolcanoes = (world, turn, game) => {
    const smoking = game.extension(SmokingVolcano_1.smokingVolcanoes), erupted = [], woken = [];
    [...smoking.entries()].forEach((volcano) => {
        volcano.pass();
        if (volcano.turnsLeft() <= 0) {
            smoking.unregister(volcano);
            (0, exports.erupt)(volcano.tile(), game);
            erupted.push(volcano.tile());
        }
    });
    const chance = (0, exports.eruptionChance)(turn);
    world
        .entries()
        .filter((tile) => tile.terrain() instanceof Terrains_1.Volcano)
        .forEach((tile) => {
        if (game.rng() < chance &&
            !erupted.includes(tile) &&
            !smoking.entries().some((volcano) => volcano.tile() === tile)) {
            smoking.register(new SmokingVolcano_1.default(tile));
            woken.push(tile);
        }
    });
    return { smoking: woken, erupted };
};
exports.stirVolcanoes = stirVolcanoes;
//# sourceMappingURL=eruption.js.map