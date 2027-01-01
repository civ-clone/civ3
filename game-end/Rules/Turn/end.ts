import {
  VictoryGame,
  contenders,
  dominates,
  elected,
  standingOn,
  votesOn,
  winsByCulture,
} from '../../lib/victory';
import { conqueror, isConquest } from '@civ-clone/base-game-end/lib/conquest';
import Criterion from '@civ-clone/core-rule/Criterion';
import { END_YEAR } from '../../lib/scoring';
import Effect from '@civ-clone/core-rule/Effect';
import End from '@civ-clone/core-turn-based-game/Rules/End';
import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
import Turn from '@civ-clone/core-turn-based-game/Turn';
import endGame from '@civ-clone/core-turn-based-game/lib/endGame';
import { rankings } from '@civ-clone/core-power/lib/rank';
import { yearReached } from '@civ-clone/base-game-end/lib/year';

/** The endings looked for once every player has moved. The first to apply ends the game, and none applies after it. */
export const getRules = (
  game: Pick<Game, 'engine' | 'gameResult' | 'rules' | 'year'> & VictoryGame
): End[] => {
  const end = (reason: string, winner: Player | null, turn: Turn): void => {
      endGame(reason, winner, game.gameResult, game.rules, turn);
    },
    // Whoever `wins`, if anybody does.
    wonBy = (
      reason: string,
      winner: (turn: Turn) => Player | null | undefined
    ): End =>
      new End(
        `civ3-game-end:turn/end/${reason}`,
        new Criterion((): boolean => game.gameResult.get() === null),
        new Effect((turn: Turn): void => {
          const player = winner(turn) ?? null;

          if (player !== null) {
            end(reason, player, turn);
          }
        })
      );

  return [
    // One civilization is left of several, whoever destroyed the rest. The barbarians don't count.
    new End(
      'civ3-game-end:turn/end/conquest',
      new Criterion((): boolean =>
        isConquest(game.players, game.playerWorlds, game.rules)
      ),
      new Effect((turn: Turn): void =>
        end('conquest', conqueror(game.players, game.rules), turn)
      )
    ),

    wonBy('domination', () =>
      contenders(game).find((player) => dominates(player, game))
    ),
    wonBy('culture', () =>
      contenders(game).find((player) => winsByCulture(player, game))
    ),
    wonBy('diplomacy', (turn) => elected(turn.value(), game)),

    // The final year has come, and the highest score wins.
    new End(
      'civ3-game-end:turn/end/date',
      new Criterion((turn: Turn): boolean =>
        yearReached(game.year, turn.value(), END_YEAR)
      ),
      new Effect((turn: Turn): void =>
        end('date', rankings(contenders(game), game.rules)[0] ?? null, turn)
      )
    ),

    // The United Nations voted, and nobody won by that or anything else: whoever stood or voted hears it came to nothing.
    //  Last, and asked as it applies, as every criterion is asked before any of the endings above is.
    new End(
      'civ3-game-end:turn/end/inconclusive-vote',
      new Effect((turn: Turn): void => {
        const votes = votesOn(turn.value(), game);

        if (votes.length > 0 && game.gameResult.get() === null) {
          game.engine.emit(
            'united-nations:inconclusive',
            standingOn(turn.value(), game),
            votes
          );
        }
      })
    ),
  ];
};

export default getRules;
