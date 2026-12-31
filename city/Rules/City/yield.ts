import { Corruption, Production, Trade, Waste } from '../../Yields';
import { lossesOf, lostOf } from '../../lib/corruption';
import City from '@civ-clone/core-city/City';
import Description from '@civ-clone/core-rule/Description';
import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import { High } from '@civ-clone/core-rule/Priorities';
import { Palace } from '../../../city-improvement/CityImprovements';
import Priority from '@civ-clone/core-rule/Priority';
import Yield from '@civ-clone/core-yield/Yield';
import YieldRule from '@civ-clone/core-city/Rules/Yield';
import { totalOf } from '../../lib/specialists';
import { leaderCelebration } from '../../../city-happiness/lib/cityStatus';
import { reduceYield } from '@civ-clone/core-yield/lib/reduceYields';

export const getRules = (game: Game): YieldRule[] => [
  // What each worked tile gives the city, its buildings' extra (`city-improvement`'s `tile-yield`) included.
  new YieldRule(
    'civ3-city:city/yield/worked-tiles',
    new Priority(0), // X High
    new Effect((city: City) => {
      const rules = city.tileYieldRules();

      return city
        .tilesWorked()
        .entries()
        .flatMap((tile) =>
          city.tileYields(tile, rules).map(
            (tileYield: Yield) =>
              new (tileYield.constructor as typeof Yield)(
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
  new YieldRule(
    'civ3-city:city/yield/corruption',
    new High(),
    new Effect((city: City, yields: Yield[]): Yield[] => {
      const { corruption, waste } = lossesOf(
          city,
          leaderCelebration(city, game.pendingEffects) !== null,
          game
        ),
        recovered = totalOf(city, 'recovers', game),
        // Policemen win some of it back, but for what is lost where nobody governs.
        lost = (made: number, loss: number): number =>
          loss >= 1 ? made : Math.max(0, lostOf(made, loss) - recovered);

      return [
        new Corruption(
          lost(reduceYield(yields, Trade), corruption),
          corruption.toFixed(2)
        ),
        new Waste(
          lost(reduceYield(yields, Production), waste),
          waste.toFixed(2)
        ),
      ];
    }),
    new Description({ type: 'capital', subject: Palace, yield: Corruption })
  ),
];

export default getRules;
