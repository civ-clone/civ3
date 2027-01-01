import {
  UNIT_DISEASE_CHANCE,
  diseaseChance,
  infect,
  restingUnwell,
} from '../../lib/disease';
import Effect from '@civ-clone/core-rule/Effect';
import { End } from '@civ-clone/core-turn-based-game/Rules/End';
import { Game } from '@civ-clone/core-game';
import currentWorld from '../../../world/lib/currentWorld';
import depleteDeposits from '../../lib/deposits';
import isBarbarian from '@civ-clone/base-civilization-barbarian/isBarbarian';
import { noteRanOut } from '../../../resources/lib/ranOut';
import { stirVolcanoes } from '../../lib/eruption';

/** What the world does of itself, once everybody has moved. */
export const getRules = (game: Game): End[] => [
  new End(
    'civ3-nature:turn/end/deposits',
    new Effect((): void => {
      const world = currentWorld(game.landMasses);

      if (world !== null) {
        depleteDeposits(world, game).forEach(([{ resource }, from, to]) => {
          noteRanOut(resource, from, game);
          game.engine.emit('resource:ran-out', resource, from, to);
        });
      }
    })
  ),

  new End(
    'civ3-nature:turn/end/disease',
    new Effect((): void =>
      game.cities
        .filter((city) => !city.destroyed() && !isBarbarian(city.player()))
        .forEach((city): void => {
          const chance = diseaseChance(city, game);

          if (chance === 0 || game.rng() >= chance) {
            return;
          }

          const lost = infect(city, game);

          if (lost > 0) {
            game.engine.emit('city:disease', city, lost);
          }
        })
    )
  ),

  new End(
    'civ3-nature:turn/end/units-ill',
    new Effect((): void =>
      restingUnwell(game).forEach((unit): void => {
        if (game.rng() < UNIT_DISEASE_CHANCE) {
          game.engine.emit('unit:disease', unit, unit.tile());
          unit.destroy();
        }
      })
    )
  ),

  new End(
    'civ3-nature:turn/end/volcanoes',
    new Effect((): void => {
      const world = currentWorld(game.landMasses);

      if (world === null) {
        return;
      }

      const { smoking, erupted } = stirVolcanoes(
        world,
        game.turn.value(),
        game
      );

      smoking.forEach((tile) => game.engine.emit('volcano:smoking', tile));
      erupted.forEach((tile) => game.engine.emit('volcano:erupted', tile));
    })
  ),
];

export default getRules;
