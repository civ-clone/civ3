import {
  emitHutDiscovered,
  removeHut,
} from '@civ-clone/base-goody-hut/lib/entering';
import Discovered from '@civ-clone/core-goody-hut/Rules/Discovered';
import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import GoodyHut from '@civ-clone/core-goody-hut/GoodyHut';
import Unit from '@civ-clone/core-unit/Unit';
import { chanceOfAnother, chancesAt } from '../../villageTable';
import hasCivilizationTrait from '../../../civilization/lib/hasCivilizationTrait';
import { levelOf } from '../../../difficulty/level';
import { villages } from './action';

/** One of `items`, each as likely as its `chance` against the others': `null` when none has any. */
export const drawFrom = <T>(
  items: T[],
  chance: (item: T) => number,
  rng: () => number
): T | null => {
  const total = items.reduce((sum, item) => sum + chance(item), 0);

  if (total <= 0) {
    return null;
  }

  let left = rng() * total;

  return items.find((item) => (left -= chance(item)) < 0) ?? null;
};

/** What a village holds is drawn from what it can, as the level has it. */
export const getRules = (
  game: Pick<Game, 'difficulty' | 'engine' | 'goodyHuts' | 'rng'>
): Discovered[] => [
  new Discovered(
    'civ3-goody-hut:goody-hut/discovered/gone',
    new Effect(removeHut(game.goodyHuts))
  ),
  new Discovered(
    'civ3-goody-hut:goody-hut/discovered/outcome',
    new Effect((goodyHut: GoodyHut, unit: Unit): void => {
      const chances = chancesAt(
          levelOf(game.difficulty),
          hasCivilizationTrait(unit.player(), 'expansionist')
        ),
        action = drawFrom(
          goodyHut.actions(unit),
          (offered) => {
            const village = villages.get(offered.constructor);

            return village === undefined
              ? chanceOfAnother(chances)
              : chances[village] ?? 0;
          },
          game.rng
        );

      if (action !== null) {
        goodyHut.action(action);
      }
    })
  ),
  new Discovered(
    'civ3-goody-hut:goody-hut/discovered/told',
    new Effect(emitHutDiscovered(game.engine))
  ),
];

export default getRules;
