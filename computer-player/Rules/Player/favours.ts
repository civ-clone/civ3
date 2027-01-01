// What each civilization's cities build sooner than another's would. The original lists what they are for each, and not
//  how much it counts: those who have tried it out found little, so neither does it here. The amount is ours.
import BuildWeight from '@civ-clone/base-leader-personality/Rules/Player/BuildWeight';
import Civilization from '@civ-clone/core-civilization/Civilization';
import Criterion from '@civ-clone/core-rule/Criterion';
import Effect from '@civ-clone/core-rule/Effect';
import Player from '@civ-clone/core-player/Player';
import { civilizationEntry } from '../../../civilization/civilizationTable';
import { favouredBy } from '../../lib/favours';

/** How much more an item counts for that its builder favours, however many ways it does. */
export const FAVOURED = 1.25;

export const getRules = (): BuildWeight[] => [
  new BuildWeight(
    'civ3-computer-player:player/build-weight/civilization',
    new Criterion((player: Player, item: object): boolean => {
      const builds = civilizationEntry(
        player.civilization()?.constructor as typeof Civilization
      )?.builds;

      return (
        builds !== undefined &&
        favouredBy(item).some((sort) => builds.includes(sort))
      );
    }),
    new Effect((): number => FAVOURED)
  ),
];

export default getRules;
