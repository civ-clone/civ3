import City from '@civ-clone/core-city/City';
import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
/** Whether nobody's propaganda works on `player`'s people. */
export declare const isImmune: (
  player: Player,
  game: Pick<Game, 'playerGovernments'>
) => boolean;
/** The chance, in percent, that `player` wins over a citizen of `city`: one of the city's owner's people. */
export declare const persuasion: (
  city: City,
  player: Player,
  game: Game
) => number;
/** How many of `city`'s people `player` wins over, each on their own. */
export declare const wonOver: (
  city: City,
  player: Player,
  game: Game
) => number;
/** Whether `citizens` are enough of `city`'s people for it to come over. */
export declare const isEnough: (
  citizens: number,
  city: City,
  game: Game
) => boolean;
