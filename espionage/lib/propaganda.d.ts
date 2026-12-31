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
/** Whether `player` wins over enough of `city`'s people for it to come over. */
export declare const isWonOver: (
  city: City,
  player: Player,
  game: Game
) => boolean;
