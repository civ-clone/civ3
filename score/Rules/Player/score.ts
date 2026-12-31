import { citizenSummary } from '../../../city-happiness/lib/calculateCitizenState';
import moodsOf from '../../../city-happiness/lib/moods';
import City from '@civ-clone/core-city/City';
import Effect from '@civ-clone/core-rule/Effect';
import { FutureTechnology } from '../../../science/Advances';
import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
import Score from '@civ-clone/core-score/Rules/Score';
import TurnEnd from '@civ-clone/core-player/Rules/TurnEnd';
import Tile from '@civ-clone/core-world/Tile';
import { scoreHistories } from '../../ScoreHistory';
import { heldBy } from '@civ-clone/core-territory/TileOwner';
import { levelOf } from '../../../difficulty/level';
import { victoryBonus } from '../../../game-end/lib/scoring';

export type ScoreGame = Pick<
  Game,
  | 'cities'
  | 'cityGrowth'
  | 'difficulty'
  | 'extension'
  | 'gameResult'
  | 'playerResearch'
  | 'specialists'
  | 'year'
>;

/** The land `player`'s cities hold: what their borders take in, or in a game with none, what they can work. */
export const landHeld = (
  player: Player,
  { cities }: Pick<Game, 'cities'>
): number =>
  new Set(
    cities
      .getByPlayer(player)
      .flatMap((city: City): Tile[] => [
        ...(heldBy(city) ?? city.tiles().entries()),
      ])
      .filter((tile) => tile.isLand())
  ).size;

/** What `player` would score for this turn alone: a point for each tile of land and each citizen, two for a happy one and
 *  none for an unhappy one, and one for each Future Technology, all times the level. */
export const turnScore = (
  player: Player,
  game: ScoreGame
): { [term: string]: number } => {
  const level = levelOf(game.difficulty) + 1;

  return {
    land: landHeld(player, game) * level,
    citizens:
      game.cities.getByPlayer(player).reduce((total, city) => {
        const [unhappy, , happy] = citizenSummary(
          moodsOf(city, city.yields(), game)
        );

        return total + game.cityGrowth.getByCity(city).size() + happy - unhappy;
      }, 0) * level,
    'future-technology':
      game.playerResearch
        .filter((research) => research.player() === player)
        .flatMap((research) => research.complete())
        .filter((advance) => advance instanceof FutureTechnology).length *
      level,
  };
};

/** A civilization's score: the average of its turns' so far. Winning adds more the sooner it comes. */
export const getRules = (game: ScoreGame): (Score | TurnEnd)[] => {
  const average = (term: string): Score =>
    new Score(
      `civ3-score:player/score/${term}`,
      new Effect((player: Player) => ({
        term,
        value:
          game.extension(scoreHistories).getByPlayer(player)?.average(term) ??
          turnScore(player, game)[term],
      }))
    );

  return [
    new TurnEnd(
      'civ3-score:player/turn-end/score',
      new Effect((player: Player): void =>
        game
          .extension(scoreHistories)
          .forPlayer(player)
          .record(turnScore(player, game))
      )
    ),

    average('land'),
    average('citizens'),
    average('future-technology'),

    new Score(
      'civ3-score:player/score/victory',
      new Effect((player: Player) => {
        const result = game.gameResult.get();

        return {
          term: 'victory',
          value:
            result !== null && result.winner() === player
              ? victoryBonus(
                  game.year.value(result.turn()),
                  levelOf(game.difficulty)
                )
              : 0,
        };
      })
    ),
  ];
};

export default getRules;
