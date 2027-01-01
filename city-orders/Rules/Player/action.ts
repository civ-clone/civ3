import {
  AbandonCity,
  DraftCitizen,
  HurryWithCitizens,
  RazeCity,
} from '../../PlayerActions';
import { canAbandon, canRaze } from '../../lib/raze';
import Action from '@civ-clone/core-player/Rules/Action';
import City from '@civ-clone/core-city/City';
import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import { Low } from '@civ-clone/core-rule/Priorities';
import Player from '@civ-clone/core-player/Player';
import PlayerAction from '@civ-clone/core-player/PlayerAction';
import { canDraft } from '../../lib/draft';
import { citizensToHurry } from '../../lib/hurry';

/** The cities that can hurry with citizens now, those that can draft one, and those that can be left or razed. */
export const getRules = (game: Game): Action[] => [
  new Action(
    'civ3-city-orders:player/action/citizens',
    // After what has to be done, which is asked for again and again, and is much less work to find.
    new Low(),
    new Effect((player: Player): PlayerAction[] =>
      game.cities.getByPlayer(player).flatMap((city: City): PlayerAction[] => {
        const citizens = citizensToHurry(city, game),
          unit = canDraft(city, game);

        return [
          ...(citizens === null
            ? []
            : [new HurryWithCitizens(player, city, citizens)]),
          ...(unit === null ? [] : [new DraftCitizen(player, city, unit)]),
          ...(canRaze(city, game) ? [new RazeCity(player, city)] : []),
          ...(canAbandon(city, game) ? [new AbandonCity(player, city)] : []),
        ];
      })
    )
  ),
];

export default getRules;
