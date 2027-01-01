import Created from '@civ-clone/core-diplomacy/Rules/Interaction/Created';
import Criterion from '@civ-clone/core-rule/Criterion';
import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import Interaction from '@civ-clone/core-diplomacy/Interaction';
import Peace from '@civ-clone/base-diplomacy-declaration-peace/Peace';
import War from '@civ-clone/base-diplomacy-declaration-war/War';
import { demobilise } from '../../lib/mobilise';

/** A peace that ends a war with anybody, whoever else is still fought, ends it. The one civilizations meet in doesn't. */
export const getRules = (
  game: Pick<Game, 'engine' | 'extension' | 'interactions'>
): Created[] => [
  new Created(
    'civ3-mobilisation:interaction/created/demobilise',
    new Criterion(
      (interaction: Interaction): boolean => interaction instanceof Peace
    ),
    new Effect((interaction: Interaction): void => {
      const [player, other] = interaction.players();

      const earlier = game.interactions.getByPlayers(player, other);

      // A war that began with an attack was never declared: what it left is the peace it ended.
      if (
        !earlier.some((each) => each instanceof Peace && each.active()) &&
        earlier.some((each) => each instanceof Peace || each instanceof War)
      ) {
        [player, other].forEach((signatory) => demobilise(signatory, game));
      }
    })
  ),
];

export default getRules;
