import { CHANCE_WATCH_ENDS } from '../../lib/missions';
import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
import SpiesWatchedFor from '../../Records/SpiesWatchedFor';
import TurnStart from '@civ-clone/core-player/Rules/TurnStart';

/** Each turn, some who caught a spy being planted stop looking out for the next. */
export const getRules = (game: Game): TurnStart[] => [
  new TurnStart(
    'civ3-espionage:player/turn-start/watch-ends',
    new Effect((player: Player): void =>
      game.interactions
        .getByPlayer(player)
        .filter(
          (interaction) =>
            interaction instanceof SpiesWatchedFor &&
            interaction.holder() === player &&
            game.rng() * 100 < CHANCE_WATCH_ENDS
        )
        .forEach((interaction) => game.interactions.unregister(interaction))
    )
  ),
];

export default getRules;
