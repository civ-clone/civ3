import { ArmyUnit } from '../../../unit/Units';
import { Build } from '@civ-clone/core-city-build/Rules/Build';
import BuildingEntry from '../../../city-improvement/BuildingEntry';
import City from '@civ-clone/core-city/City';
import { Game } from '@civ-clone/core-game';
import Unit from '@civ-clone/core-unit/Unit';
import { Victorious } from '../../../unit/UnitImprovements';
import World from '@civ-clone/core-world/World';
import worldSizeOf from '../../../world/lib/worldSize';
import { siteRule } from '@civ-clone/base-city-improvement-rules/lib/build';

/** How many cities those that need many do in `world`: ten on a Standard one. */
export const citiesNeeded = (world: World | null): number =>
  Math.floor(worldSizeOf(world).optimalCities / 2);

/**
 * What a small Wonder needs that no requirement says: that its player has none already, the cities some want, and the
 *  armies, as many as the entry says or one that has won a battle.
 */
export const getRules = (table: BuildingEntry[], game: Game): Build[] => {
  const armies = (city: City): Unit[] =>
    game.units
      .getByPlayer(city.player())
      .filter((unit) => unit instanceof ArmyUnit);

  return table.flatMap(
    ({ building, armiesNeeded, needsManyCities, needsVictoriousArmy }) => [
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
      ...(needsManyCities
        ? [
            siteRule(
              `civ3-wonder:city/build/many-cities/${building.name}`,
              building,
              (city) =>
                game.cities
                  .getByPlayer(city.player())
                  .filter((own) => !own.destroyed()).length >=
                citiesNeeded(city.tile().map())
            ),
          ]
        : []),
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
    ]
  );
};

export default getRules;
