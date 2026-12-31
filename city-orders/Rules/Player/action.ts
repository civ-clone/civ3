import { DraftCitizen, HurryWithCitizens } from '../../PlayerActions';
import Action from '@civ-clone/core-player/Rules/Action';
import City from '@civ-clone/core-city/City';
import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
import PlayerAction from '@civ-clone/core-player/PlayerAction';
import { canDraft } from '../../lib/draft';
import { citizensToHurry } from '../../lib/hurry';

/** The cities that can hurry with citizens now, and those that can draft one. */
export const getRules = (game: Game): Action[] => [
  new Action(
    'civ3-city-orders:player/action/citizens',
    new Effect((player: Player): PlayerAction[] =>
      game.cities.getByPlayer(player).flatMap((city: City): PlayerAction[] => {
        const citizens = citizensToHurry(city, game),
          unit = canDraft(city, game);

        return [
          ...(citizens === null
            ? []
            : [new HurryWithCitizens(player, city, citizens)]),
          ...(unit === null ? [] : [new DraftCitizen(player, city, unit)]),
        ];
      })
    )
  ),
];

export default getRules;
