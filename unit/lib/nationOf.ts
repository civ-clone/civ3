import UnitNationality, { unitNationalities } from '../UnitNationality';
import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
import Unit from '@civ-clone/core-unit/Unit';

export type NationGame = Pick<Game, 'extension'>;

// Of those that are no more: what they last did, such as join a city, can be asked about after they are gone.
const departed = new WeakMap<Unit, Player>();

/** Whose people `unit` is of: its owner's, unless it was captured from somebody. */
export const nationOf = (unit: Unit, game: NationGame): Player =>
  game.extension(unitNationalities).getByUnit(unit)?.nation() ??
  departed.get(unit) ??
  unit.player();

/** Whether `unit` serves somebody who isn't of its people. */
export const isForeign = (unit: Unit, game: NationGame): boolean =>
  nationOf(unit, game) !== unit.player();

/** Has `unit` be of `nation`'s people from now on. */
export const setNation = (
  unit: Unit,
  nation: Player,
  game: NationGame
): void => {
  const registry = game.extension(unitNationalities),
    known = registry.getByUnit(unit);

  if (known !== null) {
    registry.unregister(known);
  }

  if (nation !== unit.player()) {
    registry.register(new UnitNationality(unit, nation));
  }
};

/** As `unit` is destroyed. */
export const forgetNation = (unit: Unit, game: NationGame): void => {
  const registry = game.extension(unitNationalities),
    known = registry.getByUnit(unit);

  if (known !== null) {
    departed.set(unit, known.nation());
    registry.unregister(known);
  }
};

export default nationOf;
