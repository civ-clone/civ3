import { ArmyUnit } from '../../../unit/Units';
import { Build } from '@civ-clone/core-city-build/Rules/Build';
import BuildingEntry from '../../../city-improvement/BuildingEntry';
import City from '@civ-clone/core-city/City';
import { Game } from '@civ-clone/core-game';
import Unit from '@civ-clone/core-unit/Unit';
import { Victorious } from '../../../unit/UnitImprovements';
import { siteRule } from '@civ-clone/base-city-improvement-rules/lib/build';

/**
 * What a small Wonder needs that no requirement says: that its player has none already, and the armies some want, as many
 *  as the entry says or one that has won a battle.
 */
export const getRules = (table: BuildingEntry[], game: Game): Build[] => {
  const armies = (city: City): Unit[] =>
    game.units
      .getByPlayer(city.player())
      .filter((unit) => unit instanceof ArmyUnit);

  return table.flatMap(({ building, armiesNeeded, needsVictoriousArmy }) => [
    siteRule(
      `civ3-wonder:city/build/once-each/${building.name}`,
      building,
      (city) =>
        !game.cityImprovements
          .getByType(building)
          .some((built) => built.city().player() === city.player())
    ),
    ...(armiesNeeded === undefined
      ? []
      : [
          siteRule(
            `civ3-wonder:city/build/armies/${building.name}`,
            building,
            (city) => armies(city).length >= armiesNeeded
          ),
        ]),
    ...(needsVictoriousArmy
      ? [
          siteRule(
            `civ3-wonder:city/build/victorious-army/${building.name}`,
            building,
            (city) =>
              armies(city).some((army) =>
                game.unitImprovements
                  .getByUnit(army)
                  .some((improvement) => improvement instanceof Victorious)
              )
          ),
        ]
      : []),
  ]);
};

export default getRules;
