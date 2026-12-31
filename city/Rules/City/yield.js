'use strict';
Object.defineProperty(exports, '__esModule', { value: true });
exports.getRules = void 0;
const Yields_1 = require('../../Yields');
const corruption_1 = require('../../lib/corruption');
const Description_1 = require('@civ-clone/core-rule/Description');
const Effect_1 = require('@civ-clone/core-rule/Effect');
const Priorities_1 = require('@civ-clone/core-rule/Priorities');
const CityImprovements_1 = require('../../../city-improvement/CityImprovements');
const Priority_1 = require('@civ-clone/core-rule/Priority');
const Yield_1 = require('@civ-clone/core-city/Rules/Yield');
const cityStatus_1 = require('../../../city-happiness/lib/cityStatus');
const reduceYields_1 = require('@civ-clone/core-yield/lib/reduceYields');
const getRules = (game) => [
  // What each worked tile gives the city, its buildings' extra (`city-improvement`'s `tile-yield`) included.
  new Yield_1.default(
    'civ3-city:city/yield/worked-tiles',
    new Priority_1.default(0), // X High
    new Effect_1.default((city) => {
      const rules = city.tileYieldRules();
      return city
        .tilesWorked()
        .entries()
        .flatMap((tile) =>
          city.tileYields(tile, rules).map(
            (tileYield) =>
              new tileYield.constructor(
                tileYield.value(),
                tile.id() +
                  ': ' +
                  tileYield
                    .values()
                    .map(([, provider]) => provider)
                    .join('-')
              )
          )
        );
    })
  ),
  // Commerce lost to corruption, before it is shared out, and shields to waste, before any building adds to them.
  new Yield_1.default(
    'civ3-city:city/yield/corruption',
    new Priorities_1.High(),
    new Effect_1.default((city, yields) => {
      const { corruption, waste } = (0, corruption_1.lossesOf)(
        city,
        (0, cityStatus_1.leaderCelebration)(city, game.pendingEffects) !== null,
        game
      );
      return [
        new Yields_1.Corruption(
          (0, corruption_1.lostOf)(
            (0, reduceYields_1.reduceYield)(yields, Yields_1.Trade),
            corruption
          ),
          corruption.toFixed(2)
        ),
        new Yields_1.Waste(
          (0, corruption_1.lostOf)(
            (0, reduceYields_1.reduceYield)(yields, Yields_1.Production),
            waste
          ),
          waste.toFixed(2)
        ),
      ];
    }),
    new Description_1.default({
      type: 'capital',
      subject: CityImprovements_1.Palace,
      yield: Yields_1.Corruption,
    })
  ),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=yield.js.map
