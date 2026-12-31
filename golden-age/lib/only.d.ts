import { GoldenAgeGame } from '@civ-clone/base-golden-age/goldenAge';
import { Game } from '@civ-clone/core-game';
import { GoldenAgeCause } from '@civ-clone/base-golden-age/causes';
import Player from '@civ-clone/core-player/Player';
/** What starts a golden age: the civilization's own unit winning a battle, or its Wonders. */
export declare const OWN_UNIT: GoldenAgeCause;
export declare const WONDERS: GoldenAgeCause;
/** Whether `player` is still to have their golden age: a civilization has one, and only one. */
export declare const stillToCome: (
  player: Player,
  game: Pick<GoldenAgeGame, 'extension'>
) => boolean;
/** Starts `player`'s golden age, unless they've had it. */
export declare const startTheirs: (
  player: Player,
  cause: GoldenAgeCause,
  game: GoldenAgeGame & Pick<Game, 'engine'>
) => void;
