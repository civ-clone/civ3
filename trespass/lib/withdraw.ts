import {
  WithdrawGame as SharedGame,
  withdrawal,
} from '@civ-clone/base-territory/withdraw';
import BarbarianCamp from '../../barbarians/BarbarianCamp';
import { Fortified } from '../../unit/UnitImprovements';
import { Game } from '@civ-clone/core-game';
import { Land } from '../../unit/Types';
import Tile from '@civ-clone/core-world/Tile';
import Unit from '@civ-clone/core-unit/Unit';
import { civ1Distance } from '../../world/lib/civ1Distance';
import { isLake } from '../../world/lib/freshWater';
import { mightSink } from '../../unit/Rules/Player/turnEnd';

export type WithdrawGame = SharedGame &
  Pick<Game, 'goodyHuts' | 'tileImprovements' | 'unitImprovements'>;

const ours = (game: WithdrawGame) =>
  withdrawal(game, {
    distance: civ1Distance,
    isByLand: (unit) => unit instanceof Land,
    isSafe: (unit, tile) =>
      // Nobody is sent where they'd drown, whatever their civilization knows of the sea.
      !mightSink(unit, false, tile) &&
      // Nor to open a village or scatter a camp.
      game.goodyHuts.getByTile(tile) === null &&
      !game.tileImprovements
        .getByTile(tile)
        .some((improvement) => improvement instanceof BarbarianCamp),
    // On the sea, and not on a lake.
    isPort: (city) =>
      city
        .tile()
        .getNeighbours()
        .some((tile) => tile.isWater() && !isLake(tile)),
    // Not dug in where it is going.
    leaving: (unit) =>
      game.unitImprovements
        .getByUnit(unit)
        .filter((improvement) => improvement instanceof Fortified)
        .forEach((improvement) =>
          game.unitImprovements.unregister(improvement)
        ),
  });

/** The nearest tile that is nobody's or its own for `unit`, by land on the same land, or else its nearest city. */
export const wayOut = (unit: Unit, game: WithdrawGame): Tile | null =>
  ours(game).wayOut(unit);

/** Puts each of `units` off the land it is on, and returns those there was somewhere for. */
export const withdraw = (units: Unit[], game: WithdrawGame): Unit[] =>
  ours(game).withdraw(units);
