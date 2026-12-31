import StrategyNote, {
  generateKey,
} from '@civ-clone/core-strategy/StrategyNote';
import CityBuild from '@civ-clone/core-city-build/CityBuild';
import { Game } from '@civ-clone/core-game';

type HandedGame = Pick<Game, 'strategyNotes'>;

const keyFor = (cityBuild: CityBuild): string =>
  generateKey('civ3-city-orders:handed', cityBuild);

/** How many shields of what `cityBuild` has were given to it, and not for a Great Wonder. */
export const handed = (
  cityBuild: CityBuild,
  { strategyNotes }: HandedGame
): number => strategyNotes.getByKey<number>(keyFor(cityBuild))?.value() ?? 0;

/** Notes `shields` more of them. The note stays until what the city builds is done, or they are lost. */
export const noteHanded = (
  cityBuild: CityBuild,
  shields: number,
  game: HandedGame
): void =>
  game.strategyNotes.replace(
    new StrategyNote(keyFor(cityBuild), handed(cityBuild, game) + shields)
  );

export const forgetHanded = (
  cityBuild: CityBuild,
  { strategyNotes }: HandedGame
): void => {
  const note = strategyNotes.getByKey(keyFor(cityBuild));

  if (note) {
    strategyNotes.unregister(note);
  }
};
