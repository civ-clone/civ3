import Changed from '@civ-clone/core-government/Rules/Changed';
import Dependencies from '../../lib/Dependencies';
import Effect from '@civ-clone/core-rule/Effect';
import Player from '@civ-clone/core-player/Player';
import Vendetta from '@civ-clone/library-diplomacy/Declarations/Vendetta';

export const getRules = (dependencies: Dependencies): Changed[] => [
  new Changed(
    'civ3-diplomacy:player/government-changed/forget-vendettas',
    new Effect((player: Player): void =>
      dependencies.interactionRegistry
        .getByPlayer(player)
        .filter(
          (interaction): interaction is Vendetta =>
            interaction instanceof Vendetta &&
            interaction.active() &&
            interaction.holder() === player
        )
        .forEach((vendetta: Vendetta): void => vendetta.expire())
    )
  ),
];

export default getRules;
