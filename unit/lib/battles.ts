import StrategyNote, {
  generateKey,
} from '@civ-clone/core-strategy/StrategyNote';
import City from '@civ-clone/core-city/City';
import { Game } from '@civ-clone/core-game';
import Unit from '@civ-clone/core-unit/Unit';

export type BattlesGame = Pick<Game, 'strategyNotes' | 'turn'>;

/** How often a unit, or a city, has done something this turn. Kept in a note, so that a save has it. */
export const counted = (what: string) => {
  const keyFor = (unit: Unit | City): string =>
    generateKey(`civ3-unit:${what}`, unit);

  return {
    add: (unit: Unit | City, game: BattlesGame): void =>
      game.strategyNotes.replace(
        new StrategyNote(keyFor(unit), [
          game.turn.value(),
          counted(what).of(unit, game) + 1,
        ])
      ),
    forget: (unit: Unit | City, { strategyNotes }: BattlesGame): void => {
      const note = strategyNotes.getByKey(keyFor(unit));

      if (note) {
        strategyNotes.unregister(note);
      }
    },
    of: (unit: Unit | City, game: BattlesGame): number => {
      const [turn, count] = game.strategyNotes
        .getByKey<[number, number]>(keyFor(unit))
        ?.value() ?? [0, 0];

      return turn === game.turn.value() ? count : 0;
    },
  };
};

/** How often each unit has attacked this turn, and how often it has won, attacked or attacking. */
export const attacks = counted('attacks'),
  wins = counted('wins');
