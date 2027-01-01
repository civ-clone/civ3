import {
  capitalizationCost,
  capitalizationHold,
  capitalizationQueue,
  isCapitalization,
} from '@civ-clone/base-city-improvement-capitalization/lib/capitalizationRules';
import BuildCost from '@civ-clone/core-city-build/Rules/BuildCost';
import { IBuildable as Buildable } from '@civ-clone/core-city-build/Buildable';
import BuildingHeld from '@civ-clone/core-city-build/Rules/BuildingHeld';
import CityBuild from '@civ-clone/core-city-build/CityBuild';
import { Capitalization } from '../../CityImprovements';
import Criterion from '@civ-clone/core-rule/Criterion';
import Description from '@civ-clone/core-rule/Description';
import { Economics } from '../../../science/Advances';
import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import { Gold } from '../../Yields';
import Hold from '@civ-clone/core-city-build/Rules/Hold';
import { describedWealth } from '../../lib/described';

const options = { idPrefix: 'civ3-city-improvement' };

/** How many shields Wealth turns into a gold, before and after its player learns Economics. */
export const WEALTH_SHIELDS = 4,
  WEALTH_SHIELDS_WITH_ECONOMICS = 2;

/** Wealth never completes: each turn's shields become gold, and what is left over is kept for the next. */
export const getRules = (
  game: Pick<Game, 'playerResearch' | 'playerTreasuries'>
): (BuildCost | Hold | BuildingHeld)[] => [
  ...capitalizationCost(options),
  ...capitalizationHold(options),
  new BuildingHeld(
    'civ3-city-improvement:city/building-held/wealth',
    new Criterion((cityBuild: CityBuild, item: Buildable): boolean =>
      isCapitalization(item)
    ),
    new Effect((cityBuild: CityBuild): void => {
      const player = cityBuild.city().player(),
        shields = cityBuild.progress().value(),
        rate = game.playerResearch.getByPlayer(player).completed(Economics)
          ? WEALTH_SHIELDS_WITH_ECONOMICS
          : WEALTH_SHIELDS,
        gold = Math.floor(shields / rate);

      if (gold < 1) {
        return;
      }

      cityBuild.progress().set(shields - gold * rate, 'wealth');
      game.playerTreasuries.getByPlayerAndType(player, Gold).add(gold);
    }),
    new Description(
      ...describedWealth(
        Capitalization,
        WEALTH_SHIELDS,
        WEALTH_SHIELDS_WITH_ECONOMICS
      )
    )
  ),
  ...capitalizationQueue(options),
];

export default getRules;
