import Criterion from '@civ-clone/core-rule/Criterion';
import Defeated from '@civ-clone/core-player/Rules/Defeated';
import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import High from '@civ-clone/core-rule/Priorities/High';
import Player from '@civ-clone/core-player/Player';
import { atWar } from '../../../diplomacy/lib/standing';
import { demobilise } from '../../lib/mobilise';
import isBarbarian from '@civ-clone/base-civilization-barbarian/isBarbarian';
import { mobilisations } from '../../Mobilisation';

/** An enemy that is no more ends it as a peace does. First, while it is still known who was at war with them. */
export const getRules = (
  game: Pick<Game, 'engine' | 'extension' | 'interactions'>
): Defeated[] => [
  new Defeated(
    'civ3-mobilisation:player/defeated/demobilise',
    new High(),
    new Criterion((player: Player): boolean => !isBarbarian(player)),
    new Effect((player: Player): void =>
      game
        .extension(mobilisations)
        .entries()
        .map((mobilisation) => mobilisation.player())
        .filter(
          (other) =>
            other === player ||
            atWar(
              { interactionRegistry: game.interactions } as any,
              other,
              player
            )
        )
        .forEach((other) => demobilise(other, game))
    )
  ),
];

export default getRules;
