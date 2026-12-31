import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
export type AttitudeGame = Pick<
  Game,
  | 'cities'
  | 'clients'
  | 'difficulty'
  | 'extension'
  | 'interactions'
  | 'playerGovernments'
  | 'players'
  | 'rules'
  | 'traits'
  | 'turn'
>;
export type AttitudeLevel =
  | 'gracious'
  | 'polite'
  | 'cautious'
  | 'annoyed'
  | 'furious';
/** The levels, the warmest first, with the most each stands for. */
export declare const attitudeLevels: readonly (readonly [
  AttitudeLevel,
  number
])[];
/** One thing that counts towards how a player feels. */
export interface AttitudeReason {
  cause: string;
  value: number;
}
/** `holder` will remember that `toward` did something, for `value`. Barbarians neither remember nor are remembered. */
export declare const remember: (
  game: Pick<Game, 'interactions' | 'rules' | 'turn'>,
  holder: Player,
  toward: Player,
  cause: string,
  value: number
) => void;
/** Whether `holder` remembers `toward` for `cause`. */
export declare const remembers: (
  game: Pick<Game, 'interactions'>,
  holder: Player,
  toward: Player,
  cause: string
) => boolean;
/** A turn goes by, and what fades of what `holder` remembers does. */
export declare const forget: (
  game: Pick<Game, 'interactions'>,
  holder: Player
) => void;
/** What `holder` holds for and against `toward`, everything that counts. */
export declare const attitudeReasons: (
  game: AttitudeGame,
  holder: Player,
  toward: Player
) => AttitudeReason[];
/** How `holder` feels about `toward`: below 0 the warmer, above it the colder. */
export declare const attitudeOf: (
  game: AttitudeGame,
  holder: Player,
  toward: Player
) => number;
export declare const attitudeLevel: (attitude: number) => AttitudeLevel;
/** Everybody else who has met `player`, who hears of what it does. */
export declare const witnesses: (
  game: Pick<Game, 'interactions' | 'players'>,
  player: Player,
  ...except: Player[]
) => Player[];
/** `attacker` used a nuclear weapon: those it hit won't forget it, nor will anybody who hears of it. */
export declare const rememberStrike: (
  game: Pick<Game, 'interactions' | 'players' | 'rules' | 'turn'>,
  attacker: Player,
  victims: Player[]
) => void;
