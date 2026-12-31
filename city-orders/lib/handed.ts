import StrategyNote, {
  generateKey,
} from '@civ-clone/core-strategy/StrategyNote';
import CityBuild from '@civ-clone/core-city-build/CityBuild';
import { Game } from '@civ-clone/core-game';

type HandedGame = Pick<Game, 'strategyNotes' | 'turn'>;

const keyFor = (cityBuild: CityBuild): string =>
  generateKey('civ3-city-orders:handed', cityBuild);

/** Notes that `shields` of what `cityBuild` has were given to it this turn, and not for a Great Wonder. */
export const noteHanded = (
  cityBuild: CityBuild,
  shields: number,
  game: HandedGame
): void =>
  game.strategyNotes.replace(
    new StrategyNote(keyFor(cityBuild), [
      game.turn.value(),
      handed(cityBuild, game) + shields,
    ])
  );

/** How many such shields `cityBuild` was given this turn. */
export const handed = (
  cityBuild: CityBuild,
  { strategyNotes, turn }: HandedGame
): number => {
  const [given, shields] = strategyNotes
    .getByKey<[number, number]>(keyFor(cityBuild))
    ?.value() ?? [0, 0];

  return given === turn.value() ? shields : 0;
};

export const forgetHanded = (
  cityBuild: CityBuild,
  { strategyNotes }: Pick<Game, 'strategyNotes'>
): void => {
  const note = strategyNotes.getByKey(keyFor(cityBuild));

  if (note) {
    strategyNotes.unregister(note);
  }
};
