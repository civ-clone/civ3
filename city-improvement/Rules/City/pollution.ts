import {
  PollutionGame,
  pollution,
  pollutionDescriptions,
} from '../../lib/pollution';
import City from '@civ-clone/core-city/City';
import Criterion from '@civ-clone/core-rule/Criterion';
import Description from '@civ-clone/core-rule/Description';
import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import { POLLUTION_RULE } from '../../RuleIds';
import { Pollution } from '../../../world/TileImprovements';
import ProcessYield from '@civ-clone/core-city/Rules/ProcessYield';
import { Production } from '../../Yields';
import Yield from '@civ-clone/core-yield/Yield';
import { pollute } from '@civ-clone/base-city-pollution/lib/pollute';

/** The shared roll doubles the points, so this makes each a chance in a hundred. */
const ROLL_RANGE = 200;

export const getRules = (
  game: PollutionGame &
    Pick<Game, 'cities' | 'engine' | 'rng' | 'rules' | 'tileImprovements'>
): ProcessYield[] => [
  new ProcessYield(
    POLLUTION_RULE,
    // Once a turn: the consolidated shields are processed once per city.
    new Criterion(
      (cityYield: Yield): boolean => cityYield instanceof Production
    ),
    new Effect((cityYield: Yield, city: City): void =>
      pollute(
        city,
        pollution(city, game),
        { Pollution, rollRange: (): number => ROLL_RANGE },
        {
          cityRegistry: game.cities,
          tileImprovementRegistry: game.tileImprovements,
          ruleRegistry: game.rules,
          engine: game.engine,
          randomNumberGenerator: game.rng,
        }
      )
    ),
    new Description(...pollutionDescriptions())
  ),
];

export default getRules;
