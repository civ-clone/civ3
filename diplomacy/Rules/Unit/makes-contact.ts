import { Air } from '@civ-clone/library-unit/Types';
import { CONTACT_RULE } from '../../RuleIds';
import Criterion from '@civ-clone/core-rule/Criterion';
import Dependencies from '../../lib/Dependencies';
import Effect from '@civ-clone/core-rule/Effect';
import MakesContact from './MakesContact';
import Player from '@civ-clone/core-player/Player';
import Unit from '@civ-clone/core-unit/Unit';
import { hidesNationality } from '../../../unit/lib/nationality';
import { holderOf } from '@civ-clone/core-territory/TileOwner';

/**
 * A unit meets whoever's land it's on, and whoever has a unit or a city next to it, on land or at sea. Nobody can tell
 *  whose a unit without a flag is, so it neither meets anybody nor is met; and what's in the air only passes over.
 */
export const getRules = (
  dependencies: Pick<Dependencies, 'cityRegistry' | 'unitRegistry'>
): MakesContact[] => [
  new MakesContact(
    CONTACT_RULE,
    new Criterion(
      (unit: Unit): boolean => !(unit instanceof Air) && !hidesNationality(unit)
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
                  (other) => !(other instanceof Air) && !hidesNationality(other)
                )
                .map((other) => other.player()),
            ];
          }),
      ];
    })
  ),
];

export default getRules;
