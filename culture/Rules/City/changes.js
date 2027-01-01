"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const relations_1 = require("../../../government/lib/relations");
const governmentOf_1 = require("../../../government/lib/governmentOf");
const borders_1 = require("../../lib/borders");
const borders_2 = require("../../lib/borders");
const territory_1 = require("@civ-clone/base-territory/territory");
const Priorities_1 = require("@civ-clone/core-rule/Priorities");
const CanBeWorked_1 = require("@civ-clone/core-city/Rules/CanBeWorked");
const CanFoundCity_1 = require("@civ-clone/core-city/Rules/CanFoundCity");
const Captured_1 = require("@civ-clone/core-city/Rules/Captured");
const Created_1 = require("@civ-clone/core-city/Rules/Created");
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const Destroyed_1 = require("@civ-clone/core-city/Rules/Destroyed");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const Shrink_1 = require("@civ-clone/core-city-growth/Rules/Shrink");
const TerrainWorkSite_1 = require("@civ-clone/base-strategy-terrain-work/Rules/TerrainWorkSite");
const Transferred_1 = require("@civ-clone/core-city/Rules/Transferred");
const CityHeritage_1 = require("../../CityHeritage");
const CultureStore_1 = require("@civ-clone/base-yield-culture/CultureStore");
const standing_1 = require("../../lib/standing");
const Foreigners_1 = require("../../Foreigners");
const isBarbarian_1 = require("@civ-clone/base-civilization-barbarian/isBarbarian");
const Revolt_1 = require("@civ-clone/base-territory/Revolt");
const TileOwner_1 = require("@civ-clone/core-territory/TileOwner");
/** What becomes of a city's borders, culture and people as it is founded, taken or lost. */
const getRules = (game) => {
    const owners = game.extension(TileOwner_1.tileOwners), size = (city) => game.cityGrowth.getByCity(city).size(), 
    // Of a city just taken, how many of its people are of its new owner's nationality.
    cameHome = new WeakMap(), 
    // Its new owner's culture there starts from what they had before, if it was ever theirs. Its old owner's is kept.
    handOver = (city, player, loser) => {
        var _a, _b, _c, _d;
        const store = game.extension(CultureStore_1.cultureStores).forCity(city), people = game.extension(Foreigners_1.foreigners), theirs = people.forPlayer(city, loser), ours = people.of(city, player), turn = game.turn.value(), since = Math.max((_b = (_a = game.extension(CityHeritage_1.cityHeritages).getByCity(city)) === null || _a === void 0 ? void 0 : _a.foundedOn()) !== null && _b !== void 0 ? _b : 0, ...people.getByCity(city).map((entry) => entry.lostOn()));
        theirs.setCulture(store.value());
        theirs.setLost(turn, turn - since);
        store.add(((_c = ours === null || ours === void 0 ? void 0 : ours.culture()) !== null && _c !== void 0 ? _c : 0) - store.value());
        // Their own people there are simply that again. How many there were, `resistance` needs to know.
        if (ours !== null) {
            people.unregister(ours);
        }
        cameHome.set(city, (_d = ours === null || ours === void 0 ? void 0 : ours.citizens()) !== null && _d !== void 0 ? _d : 0);
        game.extension(CityHeritage_1.cityHeritages).forCity(city).clear();
    };
    return [
        // First, before the city's citizen is given a tile to work, which has to be one of its own.
        new Created_1.default('civ3-culture:city/created/borders', new Priorities_1.High(), new Effect_1.default((city) => {
            game
                .extension(CityHeritage_1.cityHeritages)
                .register(new CityHeritage_1.default(city, game.turn.value()));
            (0, borders_2.drawBorders)(game, city);
        })),
        new Destroyed_1.default('civ3-culture:city/destroyed/borders', new Effect_1.default((city) => {
            const heritage = game.extension(CityHeritage_1.cityHeritages).getByCity(city), people = game.extension(Foreigners_1.foreigners);
            if (heritage !== null) {
                game.extension(CityHeritage_1.cityHeritages).unregister(heritage);
            }
            people.unregister(...people.getByCity(city));
            (0, borders_2.drawBorders)(game);
        })),
        new Captured_1.default('civ3-culture:city/captured/culture', new Priorities_1.High(), new Effect_1.default((city, player, loser, cause) => {
            handOver(city, player, loser);
            if (!(0, Revolt_1.isRevolt)(cause)) {
                game
                    .extension(CityHeritage_1.cityHeritages)
                    .forCity(city)
                    .setTaken(game.turn.value(), loser);
            }
            (0, borders_2.drawBorders)(game);
            (0, territory_1.tellOfTiles)(game, city);
        })),
        // Last, once the city is the size its capture leaves it.
        new Captured_1.default('civ3-culture:city/captured/resistance', new Priorities_1.Low(), new Criterion_1.default((city) => !city.destroyed()), new Effect_1.default((city, player, loser, cause) => {
            var _a;
            if (city.destroyed()) {
                return;
            }
            const people = game.extension(Foreigners_1.foreigners), others = people
                .getByCity(city)
                .filter((entry) => entry.player() !== loser)
                .reduce((total, entry) => total + entry.citizens(), (_a = cameHome.get(city)) !== null && _a !== void 0 ? _a : 0), theirs = people.forPlayer(city, loser), 
            // As they stood while the city was still the loser's.
            [first] = (0, standing_1.standingOf)((0, standing_1.empireCulture)(player, game) - (0, borders_1.cultureOf)(city, game), (0, standing_1.empireCulture)(loser, game) + theirs.culture()).resistance, 
            // The editor's help has this change only how long they go on, but the game's own makers have it count from
            //  the first.
            harder = (0, relations_1.resistanceTo)((0, governmentOf_1.default)(player, game).government, (0, governmentOf_1.default)(loser, game).government);
            theirs.setCitizens(size(city) - others);
            // A city that came over of its own accord has nobody to resist, nor has one taken from or by barbarians.
            if ((0, Revolt_1.isRevolt)(cause) || (0, isBarbarian_1.default)(player) || (0, isBarbarian_1.default)(loser)) {
                theirs.setCitizens(0);
                return;
            }
            theirs.setResisting(Array.from({ length: theirs.citizens() }).filter(() => game.rng() * 100 < first + harder).length);
            if (theirs.resisting() > 0) {
                game.engine.emit('city:resistance', city, theirs.resisting());
            }
        })),
        new Transferred_1.default('civ3-culture:city/transferred/culture', new Priorities_1.High(), new Effect_1.default((city, player, loser) => {
            handOver(city, player, loser);
            game
                .extension(Foreigners_1.foreigners)
                .forPlayer(city, loser)
                .setCitizens(size(city));
            (0, borders_2.drawBorders)(game);
            (0, territory_1.tellOfTiles)(game, city);
        })),
        // Of a city's people, those who resist die first.
        new Shrink_1.default('civ3-culture:city/shrink/foreigners', new Effect_1.default((cityGrowth) => {
            const people = game.extension(Foreigners_1.foreigners).getByCity(cityGrowth.city()), total = people.reduce((sum, entry) => sum + entry.citizens(), 0), resisting = people.find((entry) => entry.resisting() > 0), one = resisting !== null && resisting !== void 0 ? resisting : (total > cityGrowth.size()
                ? people.find((entry) => entry.citizens() > 0)
                : undefined);
            if (one === undefined) {
                return;
            }
            one.setResisting(one.resisting() - 1);
            one.setCitizens(one.citizens() - 1);
        })),
        // A city works only what is within its civilization's borders.
        new CanBeWorked_1.default('civ3-culture:city/can-be-worked/borders', new Effect_1.default((tile, city) => tile === city.tile() || owners.ownerOf(tile) === city.player())),
        new CanFoundCity_1.default('civ3-culture:city/can-found-city/borders', new Effect_1.default((tile, player) => {
            const holder = owners.ownerOf(tile);
            return holder === null || holder === player;
        })),
        // A worker left to itself keeps to its own land, but for its roads.
        new TerrainWorkSite_1.default('civ3-culture:unit/terrain-work-site/borders', new Effect_1.default((tile, player, job) => {
            const holder = owners.ownerOf(tile);
            return (holder === player ||
                (holder === null && (job === 'road' || job === 'railroad')));
        })),
    ];
};
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=changes.js.map