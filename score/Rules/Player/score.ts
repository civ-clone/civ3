import {
  calculateCitizenState,
  citizenSummary,
} from '../../../city-happiness/lib/calculateCitizenState';
import City from '@civ-clone/core-city/City';
import Effect from '@civ-clone/core-rule/Effect';
import { FutureTechnology } from '../../../science/Advances';
import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
import Score from '@civ-clone/core-score/Rules/Score';
import Tile from '@civ-clone/core-world/Tile';
import { heldBy } from '@civ-clone/core-territory/TileOwner';
import { levelOf } from '../../../difficulty/level';
import { victoryBonus } from '../../../game-end/lib/scoring';

export type ScoreGame = Pick<
  Game,
  | 'cities'
  | 'cityGrowth'
  | 'difficulty'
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

/**
 * A civilization's score: a point for each tile of land and each citizen, two for a happy one and none for an unhappy
 *  one, and one for each Future Technology, all times the level. Winning adds more the sooner it comes.
 */
export const getRules = (game: ScoreGame): Score[] => {
  const byLevel = (term: string, count: (player: Player) => number): Score =>
    new Score(
      `civ3-score:player/score/${term}`,
      new Effect((player: Player) => ({
        term,
        value: count(player) * (levelOf(game.difficulty) + 1),
      }))
    );

  return [
    byLevel('land', (player) => landHeld(player, game)),

    byLevel('citizens', (player) =>
      game.cities.getByPlayer(player).reduce((total, city) => {
        const growth = game.cityGrowth.getByCity(city),
          [unhappy, , happy] = citizenSummary(
            calculateCitizenState(growth, city.yields(), game.specialists)
          );

        return total + growth.size() + happy - unhappy;
      }, 0)
    ),

    byLevel(
      'future-technology',
      (player) =>
        game.playerResearch
          .filter((research) => research.player() === player)
          .flatMap((research) => research.complete())
          .filter((advance) => advance instanceof FutureTechnology).length
    ),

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
