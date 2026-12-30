import BuildingEntry from '../../../city-improvement/BuildingEntry';
import Criterion from '@civ-clone/core-rule/Criterion';
import Description from '@civ-clone/core-rule/Description';
import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import { Low } from '@civ-clone/core-rule/Priorities';
import { Movement } from '@civ-clone/core-unit/Yields';
import { Naval } from '../../../unit/Types';
import Unit from '@civ-clone/core-unit/Unit';
import { Yield as UnitYield } from '@civ-clone/core-unit/Rules/Yield';
import Yield from '@civ-clone/core-yield/Yield';
import { isA } from '@civ-clone/core-unit/traits';
import { playerHas } from '../../../city-improvement/lib/buildings';

/** The moves each of the Wonders in `table` adds to its player's ships. */
export const getRules = (
  table: BuildingEntry[],
  game: Pick<Game, 'cityImprovements' | 'playerResearch'>
): UnitYield[] =>
  table
    .filter(({ shipMoves }) => shipMoves !== undefined)
    .map(
      (entry) =>
        new UnitYield(
          `civ3-wonder:unit/yield/${entry.building.name}`,
          new Low(),
          new Criterion(
            (unit: Unit, unitYield: Yield): boolean =>
              unitYield instanceof Movement
          ),
          new Criterion((unit: Unit): boolean => isA(unit, Naval)),
          new Criterion(
            (unit: Unit): boolean =>
              playerHas(unit.player(), entry, game) !== null
          ),
          new Effect((unit: Unit, unitYield: Yield): void =>
            unitYield.add(entry.shipMoves!, entry.building.name)
          ),
          new Description({
            type: 'unit_movement',
            subject: entry.building,
            unit: Naval,
            value: entry.shipMoves!,
            scope: 'player',
          })
        )
    );

export default getRules;
