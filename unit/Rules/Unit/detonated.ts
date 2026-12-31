import {
  CityGrowthRegistry,
  instance as cityGrowthRegistryInstance,
} from '@civ-clone/core-city-growth/CityGrowthRegistry';
import {
  CityImprovementRegistry,
  instance as cityImprovementRegistryInstance,
} from '@civ-clone/core-city-improvement/CityImprovementRegistry';
import {
  CityRegistry,
  instance as cityRegistryInstance,
} from '@civ-clone/core-city/CityRegistry';
import {
  Engine,
  instance as engineInstance,
} from '@civ-clone/core-engine/Engine';
import {
  RuleRegistry,
  instance as ruleRegistryInstance,
} from '@civ-clone/core-rule/RuleRegistry';
import {
  TileImprovementRegistry,
  instance as tileImprovementRegistryInstance,
} from '@civ-clone/core-tile-improvement/TileImprovementRegistry';
import {
  UnitRegistry,
  instance as unitRegistryInstance,
} from '@civ-clone/core-unit/UnitRegistry';
import {
  HALVE_CITIES_PRIORITY,
  halveCity,
  hasSdiDefence,
} from '../../lib/nuclear';
import Destroyed from '@civ-clone/core-unit/Rules/Destroyed';
import Detonated from '@civ-clone/base-unit-action-nuclear-attack/Rules/Detonated';
import Description from '@civ-clone/core-rule/Description';
import Effect from '@civ-clone/core-rule/Effect';
import { SdiDefence } from '@civ-clone/library-city/CityImprovements';
import { HALVE_CITIES_RULE } from '../../RuleIds';
import High from '@civ-clone/core-rule/Priorities/High';
import Low from '@civ-clone/core-rule/Priorities/Low';
import { Pollution } from '../../../world/TileImprovements';
import Priority from '@civ-clone/core-rule/Priority';
import Tile from '@civ-clone/core-world/Tile';
import TileImprovement from '@civ-clone/core-tile-improvement/TileImprovement';
import Unit from '@civ-clone/core-unit/Unit';
import { instance as rngInstance } from '@civ-clone/core-random';

/** How likely each unit near where a nuclear weapon goes off is to be destroyed. */
export const UNITS_KILLED = 1 / 2;

export const getRules: (
  cityRegistry?: CityRegistry,
  cityImprovementRegistry?: CityImprovementRegistry,
  cityGrowthRegistry?: CityGrowthRegistry,
  ruleRegistry?: RuleRegistry,
  unitRegistry?: UnitRegistry,
  engine?: Engine,
  randomNumberGenerator?: () => number,
  tileImprovementRegistry?: TileImprovementRegistry
) => Detonated[] = (
  cityRegistry: CityRegistry = cityRegistryInstance,
  cityImprovementRegistry: CityImprovementRegistry = cityImprovementRegistryInstance,
  cityGrowthRegistry: CityGrowthRegistry = cityGrowthRegistryInstance,
  ruleRegistry: RuleRegistry = ruleRegistryInstance,
  unitRegistry: UnitRegistry = unitRegistryInstance,
  engine: Engine = engineInstance,
  randomNumberGenerator: () => number = rngInstance,
  tileImprovementRegistry: TileImprovementRegistry = tileImprovementRegistryInstance
): Detonated[] => {
  const area = (tile: Tile): Tile[] => [tile, ...tile.getNeighbours()];

  return [
    new Detonated(
      'civ3-unit:unit/detonated/emit',
      new High(),
      new Effect((unit: Unit, tile: Tile): void => {
        engine.emit('unit:nuclear-detonation', unit, tile);
      })
    ),

    new Detonated(
      // Every unit in the area is destroyed, whoever it belongs to and the attacker's own too, except the units in a
      //  city with SDI Defense.
      'civ3-unit:unit/detonated/destroy-units',
      new Effect((unit: Unit, tile: Tile): void =>
        area(tile).forEach((areaTile: Tile): void => {
          const city = cityRegistry.getByTile(areaTile);

          if (city !== null && hasSdiDefence(city, cityImprovementRegistry)) {
            engine.emit('city:sdi-protected', city, unit);

            return;
          }

          unitRegistry.getByTile(areaTile).forEach((areaUnit: Unit): void => {
            // Cargo is destroyed with its transport, earlier in this loop, if the transport is lost at sea.
            if (
              areaUnit.destroyed() ||
              randomNumberGenerator() >= UNITS_KILLED
            ) {
              return;
            }

            ruleRegistry.process(Destroyed, areaUnit, unit.player());
          });
        })
      ),
      // What SDI Defense does, for the Civilopedia.
      new Description({
        type: 'protects_from',
        subject: SdiDefence,
        event: 'nuclear_attack',
        what: 'units',
      })
    ),

    new Detonated(
      HALVE_CITIES_RULE,
      new Priority(HALVE_CITIES_PRIORITY),
      new Effect((unit: Unit, tile: Tile): void =>
        area(tile).forEach((areaTile: Tile): void => {
          const city = cityRegistry.getByTile(areaTile);

          if (city === null) {
            return;
          }

          halveCity(city, unit, cityGrowthRegistry);
        })
      )
    ),

    new Detonated(
      // Fallout: each land `Tile` in the area without a city or pollution is polluted, with a 2 in 3 chance. `Low`,
      //  last, as before, after the cities are halved.
      'civ3-unit:unit/detonated/fallout',
      new Low(),
      new Effect((unit: Unit, tile: Tile): void =>
        area(tile)
          .filter(
            (areaTile: Tile): boolean =>
              areaTile.isLand() &&
              cityRegistry.getByTile(areaTile) === null &&
              !tileImprovementRegistry
                .getByTile(areaTile)
                .some(
                  (improvement: TileImprovement): boolean =>
                    improvement instanceof Pollution
                )
          )
          .forEach((areaTile: Tile): void => {
            if (randomNumberGenerator() >= 2 / 3) {
              return;
            }

            // Building it processes `Built`, which puts it on the tile.
            new Pollution(areaTile, ruleRegistry);
          })
      )
    ),
  ];
};

export default getRules;
