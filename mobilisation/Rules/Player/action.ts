import Action from '@civ-clone/core-player/Rules/Action';
import Criterion from '@civ-clone/core-rule/Criterion';
import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import { Low } from '@civ-clone/core-rule/Priorities';
import { Mobilise } from '../../PlayerActions';
import Player from '@civ-clone/core-player/Player';
import PlayerAction from '@civ-clone/core-player/PlayerAction';
import { canMobilise } from '../../lib/mobilise';

export const getRules = (
  game: Pick<Game, 'extension' | 'playerResearch'>
): Action[] => [
  new Action(
    'civ3-mobilisation:player/action/mobilise',
    new Low(),
    new Criterion((player: Player): boolean => canMobilise(player, game)),
    new Effect((player: Player): PlayerAction[] => [
      new Mobilise(player, player),
    ])
  ),
];

export default getRules;
