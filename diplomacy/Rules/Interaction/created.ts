import Contact from '@civ-clone/base-diplomacy-interaction-contact/Contact';
import Created from '@civ-clone/core-diplomacy/Rules/Interaction/Created';
import Criterion from '@civ-clone/core-rule/Criterion';
import Dependencies from '../../lib/Dependencies';
import Effect from '@civ-clone/core-rule/Effect';
import Interaction from '@civ-clone/core-diplomacy/Interaction';
import Peace from '@civ-clone/base-diplomacy-declaration-peace/Peace';
import War from '@civ-clone/base-diplomacy-declaration-war/War';
import isBarbarian from '@civ-clone/base-civilization-barbarian/isBarbarian';
import { makePeace } from '../../lib/declareWar';
import { forgetFought } from '../../lib/warCall';

export const getRules = (dependencies: Dependencies): Created[] => [
  // Civilizations meet in peace, and stay in it until one of them declares war.
  new Created(
    'civ3-diplomacy:interaction/created/meets-in-peace',
    new Criterion(
      (interaction: Interaction): boolean => interaction instanceof Contact
    ),
    new Criterion(
      (interaction: Interaction): boolean =>
        !interaction.players().some(isBarbarian)
    ),
    // Not where one has declared war on the other already.
    new Criterion((interaction: Interaction): boolean => {
      const [player, other] = interaction.players();

      return !dependencies.interactionRegistry
        .getByPlayers(player, other)
        .some((other) => other instanceof War && other.active());
    }),
    new Effect((interaction: Interaction): void => {
      const [player, other] = interaction.players();

      makePeace(dependencies, player, other);
    })
  ),
  new Created(
    'civ3-diplomacy:interaction/created/peace-clears-fought',
    new Criterion(
      (interaction: Interaction): boolean => interaction instanceof Peace
    ),
    new Effect((interaction: Interaction): void => {
      const [player, other] = interaction.players();

      forgetFought(dependencies, player, other);
    })
  ),
];

export default getRules;
