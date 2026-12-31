import City from '@civ-clone/core-city/City';
import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
declare global {
  interface ChoiceMetaDataMap {
    'city.raze': boolean | null;
  }
}
/** How many of a razed city's people make one lot of Workers. */
export declare const PEOPLE_A_WORKER = 2;
/** Whether `city` can be razed now: only on the turn it was taken. */
export declare const canRaze: (
  city: City,
  game: Pick<Game, 'extension' | 'turn'>
) => boolean;
/** Who `city` was taken from this turn, or `null`. */
export declare const takenFrom: (
  city: City,
  game: Pick<Game, 'extension' | 'turn'>
) => Player | null;
/** Whether its owner can abandon `city`: any but their last. */
export declare const canAbandon: (
  city: City,
  game: Pick<Game, 'cities'>
) => boolean;
/** Destroys a city just taken from `loser`, and puts half those left in it to work. */
export declare const raze: (city: City, loser: Player, game: Game) => void;
/** Has everybody leave `city`, which is gone with them. */
export declare const abandon: (
  city: City,
  game: Pick<Game, 'cities' | 'engine'>
) => boolean;
/**
 * Whether a computer player would sooner have the city gone. Nobody has found how the original's decide: here, it is
 *  one with no Wonder, nearer a city of its old owner's than any of its captor's, when their culture is so far ahead
 *  that it would only go back to them.
 */
export declare const wouldRaze: (
  city: City,
  player: Player,
  loser: Player,
  game: Pick<Game, 'cities' | 'cityImprovements' | 'extension'>
) => boolean;
/** Asks a person whether to keep a city they have just taken. They can still raze it later that turn. */
export declare const askToRaze: (
  city: City,
  player: Player,
  loser: Player,
  game: Game
) => Promise<void>;
