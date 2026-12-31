import { Air, Land, Naval } from '../../../unit/Types';
import BuildingEntry from '../../BuildingEntry';
import Created from '@civ-clone/core-unit/Rules/Created';
import Criterion from '@civ-clone/core-rule/Criterion';
import Description from '@civ-clone/core-rule/Description';
import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import Unit from '@civ-clone/core-unit/Unit';
import { Veteran } from '../../../unit/UnitImprovements';
import { activeBuildings } from '../../lib/buildings';
import { grantPromotion } from '@civ-clone/core-unit-promotion/promotions';
import { isA } from '@civ-clone/core-unit/traits';

/** The units each kind of building trains. */
export const trained = { land: Land, sea: Naval, air: Air };

/** Whether `entry` trains, and mends, units like `unit`. */
export const trains = (entry: BuildingEntry, unit: Unit): boolean =>
  entry.veterans !== undefined && isA(unit, trained[entry.veterans]);

/**
 * A unit that can fight is a veteran from a city with Barracks (or a Harbour or an Airport, for ships and aircraft), its
 *  own or a Wonder's. It is granted as a promotion, so an add-on can give something else in its place.
 */
export const getRules = (
  table: BuildingEntry[],
  game: Pick<
    Game,
    | 'cityImprovements'
    | 'landMasses'
    | 'playerResearch'
    | 'rules'
    | 'unitImprovements'
  >
): Created[] => [
  new Created(
    'civ3-city-improvement:unit/created/veteran',
    new Criterion((unit: Unit): boolean => unit.city() !== null),
    new Criterion(
      (unit: Unit): boolean =>
        unit.attack().value() > 0 || unit.defence().value() > 0
    ),
    new Effect((unit: Unit): void => {
      const training = activeBuildings(unit.city()!, game).find(({ entry }) =>
        trains(entry, unit)
      );

      if (training !== undefined) {
        grantPromotion(
          unit,
          Veteran,
          'building',
          {
            ruleRegistry: game.rules,
            unitImprovementRegistry: game.unitImprovements,
          },
          training.entry.building
        );
      }
    }),
    new Description(
      ...table
        .filter(({ veterans }) => veterans !== undefined)
        .map(({ building }) => ({
          type: 'unit_improvement',
          subject: building,
          improvement: Veteran,
        }))
    )
  ),
];

export default getRules;
