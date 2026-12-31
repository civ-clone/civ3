'use strict';
Object.defineProperty(exports, '__esModule', { value: true });
exports.getRules =
  exports.centreYields =
  exports.CAPITAL_COMMERCE =
  exports.CENTRE_COMMERCE =
  exports.CENTRE_SHIELDS =
  exports.CENTRE_FOOD =
    void 0;
const size_1 = require('../../lib/size');
const Yields_1 = require('../../Yields');
const City_1 = require('@civ-clone/core-city/City');
const Created_1 = require('@civ-clone/core-city-improvement/Rules/Created');
const Destroyed_1 = require('@civ-clone/core-city-improvement/Rules/Destroyed');
const Effect_1 = require('@civ-clone/core-rule/Effect');
const Grow_1 = require('@civ-clone/core-city-growth/Rules/Grow');
const Priorities_1 = require('@civ-clone/core-rule/Priorities');
const CityImprovements_1 = require('../../../city-improvement/CityImprovements');
const Shrink_1 = require('@civ-clone/core-city-growth/Rules/Shrink');
const YieldModifier_1 = require('@civ-clone/core-world/Rules/YieldModifier');
const hasCivilizationTrait_1 = require('../../../civilization/lib/hasCivilizationTrait');
/** The least a city's own tile gives, whatever it stands on, and the least commerce the capital's does. */
(exports.CENTRE_FOOD = 2),
  (exports.CENTRE_SHIELDS = 1),
  (exports.CENTRE_COMMERCE = 1),
  (exports.CAPITAL_COMMERCE = 4);
/** What a city's own tile gives, of what the tile would without it. */
const centreYields = (
  { food, shields, commerce },
  size,
  {
    agricultural = false,
    capital = false,
    commercial = false,
    industrious = false,
    seafaringPort = false,
  } = {}
) => [
  Math.max(food, exports.CENTRE_FOOD) + (agricultural ? 1 : 0),
  Math.max(shields, exports.CENTRE_SHIELDS) +
    (industrious && size > (shields > 0 ? size_1.TOWN : size_1.CITY) ? 1 : 0),
  Math.max(
    commerce,
    capital ? exports.CAPITAL_COMMERCE : exports.CENTRE_COMMERCE
  ) +
    (commercial
      ? (size > size_1.TOWN ? 1 : 0) + (size > size_1.CITY ? 1 : 0)
      : 0) +
    (seafaringPort ? 1 : 0),
];
exports.centreYields = centreYields;
const totalOf = (yields, YieldType) =>
  yields
    .filter((tileYield) => tileYield instanceof YieldType)
    .reduce((total, tileYield) => total + tileYield.value(), 0);
const sizeOf = (city, { cityGrowth }) => {
  try {
    return cityGrowth.getByCity(city).size();
  } catch (e) {
    // A city being founded, whose growth isn't registered yet.
    return 1;
  }
};
/** Before what a government takes off or adds, so Despotism's penalty counts what the city's own tile gives too. */
const getRules = (game) => {
  const forget = (city) => {
    city.tile().clearYieldCache(null);
    city.tile().clearYieldCache(city.player());
  };
  return [
    new YieldModifier_1.default(
      'civ3-city:tile/yield-modifier/centre',
      new Priorities_1.High(),
      new Effect_1.default((tile, _, yields) => {
        const city = game.cities.getByTile(tile);
        if (city === null) {
          return;
        }
        const player = city.player(),
          before = {
            food: totalOf(yields, Yields_1.Food),
            shields: totalOf(yields, Yields_1.Production),
            commerce: totalOf(yields, Yields_1.Trade),
          },
          [food, shields, commerce] = (0, exports.centreYields)(
            before,
            sizeOf(city, game),
            {
              agricultural: (0, hasCivilizationTrait_1.hasCivilizationTrait)(
                player,
                'agricultural'
              ),
              capital: game.cityImprovements
                .getByCity(city)
                .some(
                  (building) => building instanceof CityImprovements_1.Palace
                ),
              commercial: (0, hasCivilizationTrait_1.hasCivilizationTrait)(
                player,
                'commercial'
              ),
              industrious: (0, hasCivilizationTrait_1.hasCivilizationTrait)(
                player,
                'industrious'
              ),
              seafaringPort:
                tile.isCoast() &&
                (0, hasCivilizationTrait_1.hasCivilizationTrait)(
                  player,
                  'seafaring'
                ),
            }
          ),
          add = (YieldType, amount) => {
            if (amount > 0) {
              yields.push(new YieldType(amount, City_1.default.name));
            }
          };
        add(Yields_1.Food, food - before.food);
        add(Yields_1.Production, shields - before.shields);
        add(Yields_1.Trade, commerce - before.commerce);
      })
    ),
    new Grow_1.default(
      'civ3-city:city/grow/centre-tile',
      new Effect_1.default((cityGrowth) => forget(cityGrowth.city()))
    ),
    new Shrink_1.default(
      'civ3-city:city/shrink/centre-tile',
      new Effect_1.default((cityGrowth) => forget(cityGrowth.city()))
    ),
    new Created_1.default(
      'civ3-city:city-improvement/created/centre-tile',
      new Effect_1.default((building) => forget(building.city()))
    ),
    new Destroyed_1.default(
      'civ3-city:city-improvement/destroyed/centre-tile',
      new Effect_1.default((building) => forget(building.city()))
    ),
  ];
};
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=centre.js.map
