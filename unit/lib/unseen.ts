import StrategyNote, {
  generateKey,
} from '@civ-clone/core-strategy/StrategyNote';
import { AbortMove } from '../Actions';
import { generateKey as journeyOf } from '@civ-clone/base-unit-action-goto/GoTo';
import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
import Tile from '@civ-clone/core-world/Tile';
import Unit from '@civ-clone/core-unit/Unit';
import UnitAction from '@civ-clone/core-unit/Action';
import { isSeenBy } from '@civ-clone/base-unit-seen/lib/seen';
import { submergedVessel } from '@civ-clone/base-unit-seen/lib/submerged';

/** Who has run into a vessel, and where it was. In a note, so that a save has it. */
interface Found {
  by: Player[];
  tile: Tile;
}

const keyFor = (vessel: Unit): string => generateKey('civ3-unit:found', vessel),
  foundOf = (
    vessel: Unit,
    tile: Tile,
    { strategyNotes }: Pick<Game, 'strategyNotes'>
  ): Player[] => {
    const found = strategyNotes.getByKey<Found>(keyFor(vessel))?.value();

    return found !== undefined && found.tile === tile ? found.by : [];
  };

/** Whether `player` has run into `vessel` on `tile`: it's known to them until it moves from there. */
export const hasFound = (
  vessel: Unit,
  player: Player,
  tile: Tile,
  game: Pick<Game, 'strategyNotes'>
): boolean => foundOf(vessel, tile, game).includes(player);

const find = (vessel: Unit, player: Player, game: Game): void => {
  game.strategyNotes.replace(
    new StrategyNote<Found>(keyFor(vessel), {
      by: [...foundOf(vessel, vessel.tile(), game), player],
      tile: vessel.tile(),
    })
  );
};

/** Nobody need remember where `vessel` was. */
export const forgetFound = (
  vessel: Unit,
  { strategyNotes }: Pick<Game, 'strategyNotes'>
): void => {
  const note = strategyNotes.getByKey(keyFor(vessel));

  if (note) {
    strategyNotes.unregister(note);
  }
};

/** The submarines on `tile` that `player` hasn't found. */
export const unseenOn = (tile: Tile, player: Player, game: Game): Unit[] => [
  ...new Set(
    game.units
      .getByTile(tile)
      .filter((unit) => !isSeenBy(unit, player, game.rules))
      .map((unit) => submergedVessel(unit, game) ?? unit)
  ),
];

/**
 * `move`, offered as if nobody were where it goes, as far as its unit's player knows. Whoever turns out to be there stops
 *  it: the unit stays where it is, out of what the step costs, and has found them, at war or at peace, until they move. What
 *  it does about that is for its next order. (In the original the two fight at once, which starts wars nobody meant.)
 */
export const feelingItsWay = <T extends UnitAction>(move: T, game: Game): T => {
  const perform = move.perform;

  // Not one of the move's own keys: nothing sent or saved is to have it.
  return Object.defineProperty(move, 'perform', {
    value: (...args: unknown[]): void => {
      const unit = move.unit(),
        player = unit.player(),
        vessels = unseenOn(move.to(), player, game);

      if (vessels.length === 0) {
        return perform.apply(move, args);
      }

      vessels.forEach((vessel) => {
        find(vessel, player, game);
        game.engine.emit('unit:found', vessel, unit);
      });

      // A journey ends here: it would otherwise carry on by itself once the way is clear, whatever its player had done since.
      //  Emptied in place, as whatever is following it hands the unit back when there's no more of it.
      game.strategyNotes.getByKey<Tile[]>(journeyOf(unit))?.value().splice(0);

      new AbortMove(
        move.from(),
        move.to(),
        unit,
        vessels[0].player(),
        game.rules
      ).perform();
    },
  });
};
