import { Air } from '@civ-clone/library-unit/Types';
import { CONTACT_RULE } from '../../RuleIds';
import Criterion from '@civ-clone/core-rule/Criterion';
import Dependencies from '../../lib/Dependencies';
import Effect from '@civ-clone/core-rule/Effect';
import MakesContact from './MakesContact';
import Player from '@civ-clone/core-player/Player';
import Unit from '@civ-clone/core-unit/Unit';
import { hidesNationality } from '../../../unit/lib/nationality';
import { isSeenBy } from '@civ-clone/base-unit-seen/lib/seen';
import { holderOf } from '@civ-clone/core-territory/TileOwner';

/**
 * A unit meets whoever's land it's on, and whoever has a unit or a city next to it, on land or at sea. Nobody can tell
 *  whose a unit without a flag is, so it neither meets anybody nor is met, nor is a submarine that only one of the two
 *  sees; and what's in the air only passes over.
 */
export const getRules = (
  dependencies: Pick<
    Dependencies,
    'cityRegistry' | 'ruleRegistry' | 'unitRegistry'
  >
): MakesContact[] => {
  // One nobody else sees meets nobody by being there.
  const seen = (unit: Unit, by: Player): boolean =>
    isSeenBy(unit, by, dependencies.ruleRegistry);

  return [
    new MakesContact(
      CONTACT_RULE,
      new Criterion(
        (unit: Unit): boolean =>
          !(unit instanceof Air) && !hidesNationality(unit)
      ),
      new Effect((unit: Unit): Player[] => {
        const holder = holderOf(unit.tile());

        return [
          ...(holder === null ? [] : [holder]),
          ...unit
            .tile()
            .getNeighbours()
            .flatMap((tile): Player[] => {
              const city = dependencies.cityRegistry.getByTile(tile);

              return [
                ...(city === null ? [] : [city.player()]),
                ...dependencies.unitRegistry
                  .getByTile(tile)
                  .filter(
                    (other) =>
                      !(other instanceof Air) &&
                      !hidesNationality(other) &&
                      seen(other, unit.player())
                  )
                  .map((other) => other.player()),
              ];
            }),
        ].filter((other) => seen(unit, other));
      })
    ),
  ];
};

export default getRules;
