import {
  ClientRegistry,
  instance as clientRegistryInstance,
} from '@civ-clone/core-client/ClientRegistry';
import {
  GameDifficultyRegistry,
  instance as gameDifficultyRegistryInstance,
} from '@civ-clone/core-difficulty/GameDifficultyRegistry';
import CityGrowth from '@civ-clone/core-city-growth/CityGrowth';
import Cost from '@civ-clone/core-city-growth/Rules/Cost';
import Effect from '@civ-clone/core-rule/Effect';
import { costFactor } from '../../../difficulty/level';
import { foodBox } from '../../lib/size';
import isHuman from '../../../difficulty/isHuman';

// The food a city stores before it grows: by its class (town, city or metropolis), and for a computer player by what
//  its level pays.
export const getRules = (
  gameDifficultyRegistry: GameDifficultyRegistry = gameDifficultyRegistryInstance,
  clientRegistry: ClientRegistry = clientRegistryInstance
): Cost[] => [
  new Cost(
    'civ3-city:city/growth-cost/food-box',
    new Effect((cityGrowth: CityGrowth): number =>
      Math.floor(
        (foodBox(cityGrowth.size()) *
          costFactor(
            gameDifficultyRegistry,
            isHuman(cityGrowth.city().player(), clientRegistry)
          )) /
          10
      )
    )
  ),
];

export default getRules;
