import { ActionRow } from '@civ-clone/base-unit-action-rules/lib/actionRules';
import Criterion from '@civ-clone/core-rule/Criterion';
import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
import Tile from '@civ-clone/core-world/Tile';
import Unit from '@civ-clone/core-unit/Unit';
import { UnitRegistry } from '@civ-clone/core-unit/UnitRegistry';
import { unitsSeenBy } from '@civ-clone/base-unit-seen/lib/view';

/**
 * The units as they are to whoever is given orders: an order offered for a unit its player hasn't found (a submarine) would
 *  show that it was there, and whose it is.
 *
 * `units` is for the orders' criteria and effects, which ask for a tile's units without saying for whom, so it takes them to be
 *  asking for the unit whose orders `asking` is working out, and for nobody at any other time, when it has every unit.
 */
export const ordersView = ({ rules, units }: Pick<Game, 'rules' | 'units'>) => {
  let viewer: Player | null = null;

  const as = <T>(unit: Unit, ask: () => T): T => {
    // Working out one unit's orders can ask for another's.
    const before = viewer;

    viewer = unit.player();

    try {
      return ask();
    } finally {
      viewer = before;
    }
  };

  return {
    units: unitsSeenBy(units, rules, () => viewer),

    /** `row`, an order's, with its criteria and its effect asked for its unit's player. */
    asking: (row: ActionRow): ActionRow => {
      if (!('criteria' in row)) {
        return row;
      }

      const { criteria, effect } = row;

      return {
        ...row,
        criteria: criteria.map(
          (criterion) =>
            new Criterion((unit: Unit, ...args: unknown[]): boolean =>
              as(unit, () => criterion.validate(unit, ...args))
            )
        ),
        effect:
          effect instanceof Effect
            ? new Effect((unit: Unit, ...args: unknown[]) =>
                as(unit, () => effect.apply(unit, ...args))
              )
            : (unit: Unit, to: Tile, from: Tile = unit.tile()) =>
                as(unit, () => effect(unit, to, from)),
      };
    },

    /** The units as `unit`'s player knows them, for an order to go by once it's given. */
    knownTo: (unit: Unit): UnitRegistry =>
      unitsSeenBy(units, rules, () => unit.player()),
  };
};

export default ordersView;
