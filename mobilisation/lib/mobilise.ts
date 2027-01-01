import { Mobilisation, mobilisations } from '../Mobilisation';
import { Game } from '@civ-clone/core-game';
import { Nationalism } from '../../science/Advances';
import Player from '@civ-clone/core-player/Player';

export const isMobilised = (
  player: Player,
  game: Pick<Game, 'extension'>
): boolean => game.extension(mobilisations).getByPlayer(player) !== null;

/** Whether `player` can mobilise: at any time once they know Nationalism, at war or not. */
export const canMobilise = (
  player: Player,
  game: Pick<Game, 'extension' | 'playerResearch'>
): boolean =>
  game.playerResearch.getByPlayer(player)?.completed(Nationalism) === true &&
  !isMobilised(player, game);

export const mobilise = (
  player: Player,
  game: Pick<Game, 'engine' | 'extension' | 'playerResearch' | 'turn'>
): boolean => {
  if (!canMobilise(player, game)) {
    return false;
  }

  game
    .extension(mobilisations)
    .register(new Mobilisation(player, game.turn.value()));
  game.engine.emit('player:mobilised', player);

  return true;
};

/** Puts `player` back to what they do in peace, if they were mobilised. */
export const demobilise = (
  player: Player,
  game: Pick<Game, 'engine' | 'extension'>
): void => {
  const mobilisation = game.extension(mobilisations).getByPlayer(player);

  if (mobilisation === null) {
    return;
  }

  game.extension(mobilisations).unregister(mobilisation);
  game.engine.emit('player:demobilised', player);
};
