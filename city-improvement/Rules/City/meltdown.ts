import { MELTDOWN_ODDS, meltdown } from '../../lib/meltdown';
import City from '@civ-clone/core-city/City';
import Criterion from '@civ-clone/core-rule/Criterion';
import Description from '@civ-clone/core-rule/Description';
import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import { MELTDOWN_RULE } from '../../RuleIds';
import { NuclearPlant } from '../../CityImprovements';
import Priority from '@civ-clone/core-rule/Priority';
import ProcessYield from '@civ-clone/core-city/Rules/ProcessYield';
import { Production } from '../../Yields';
import Yield from '@civ-clone/core-yield/Yield';
import { inCivilDisorder } from '@civ-clone/base-city-happiness/lib/civilDisorder';

/** After every other rule for the turn's shields, the pollution's among them. */
export const MELTDOWN_PRIORITY = 3500;

/** A Nuclear Plant in a city in disorder may melt down. */
export const getRules = (
  game: Pick<
    Game,
    | 'cities'
    | 'cityGrowth'
    | 'cityImprovements'
    | 'engine'
    | 'rng'
    | 'rules'
    | 'tileImprovements'
  >
): ProcessYield[] => [
  new ProcessYield(
    MELTDOWN_RULE,
    new Priority(MELTDOWN_PRIORITY),
    // Once a turn: the consolidated shields are processed once per city.
    new Criterion(
      (cityYield: Yield): boolean => cityYield instanceof Production
    ),
    new Criterion((cityYield: Yield, city: City): boolean =>
      game.cityImprovements
        .getByCity(city)
        .some((building) => building instanceof NuclearPlant)
    ),
    // The disorder is judged here and not in a `Criterion`, as every rule's criteria are checked before any effect.
    new Effect((cityYield: Yield, city: City, cityYields: Yield[]): void => {
      if (
        inCivilDisorder(city, cityYields, game.rules) &&
        game.rng() < MELTDOWN_ODDS
      ) {
        meltdown(city, {
          cityGrowthRegistry: game.cityGrowth,
          cityImprovementRegistry: game.cityImprovements,
          cityRegistry: game.cities,
          engine: game.engine,
          randomNumberGenerator: game.rng,
          ruleRegistry: game.rules,
          tileImprovementRegistry: game.tileImprovements,
        });
      }
    }),
    new Description({ type: 'meltdown', subject: NuclearPlant })
  ),
];

export default getRules;
