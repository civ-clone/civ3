import {
  GoldenAgeGame,
  startGoldenAge,
} from '@civ-clone/base-golden-age/goldenAge';
import { Game } from '@civ-clone/core-game';
import { GoldenAgeCause } from '@civ-clone/base-golden-age/causes';
import Player from '@civ-clone/core-player/Player';
import { goldenAgesStarted } from '@civ-clone/base-golden-age/GoldenAgesStarted';

/** What starts a golden age: the civilization's own unit winning a battle, or its Wonders. */
export const OWN_UNIT: GoldenAgeCause = 'own-unit';
export const WONDERS: GoldenAgeCause = 'wonders';

/** Whether `player` is still to have their golden age: a civilization has one, and only one. */
export const stillToCome = (
  player: Player,
  game: Pick<GoldenAgeGame, 'extension'>
): boolean => game.extension(goldenAgesStarted).count(player) === 0;

/** Starts `player`'s golden age, unless they've had it. */
export const startTheirs = (
  player: Player,
  cause: GoldenAgeCause,
  game: GoldenAgeGame & Pick<Game, 'engine'>
): void => {
  if (stillToCome(player, game) && startGoldenAge(player, cause, game)) {
    game.engine.emit('player:golden-age', player, cause);
  }
};
