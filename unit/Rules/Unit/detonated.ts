import { isStopped, nuclearWeaponsAllowed } from '../../../bombard/lib/nuclear';
import { Build, IBuildCriterion } from '@civ-clone/core-city-build/Rules/Build';
import City from '@civ-clone/core-city/City';
import Criterion from '@civ-clone/core-rule/Criterion';
import Detonated from '@civ-clone/base-unit-action-nuclear-attack/Rules/Detonated';
import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import { IConstructor } from '@civ-clone/core-registry/Registry';
import { Pollution } from '../../../world/TileImprovements';
import Tile from '@civ-clone/core-world/Tile';
import Unit from '@civ-clone/core-unit/Unit';
import detonatedRules from '@civ-clone/base-unit-lifecycle/lib/detonatedRules';
import { unitEntry } from '../../unitTable';

/** How likely each tile of land there without a city is to be polluted. */
export const FALLOUT = 2 / 3;

/** How likely each unit there is to die. One aboard a ship is lost with it too, and an army lives or dies as one. */
export const UNITS_KILLED = 1 / 2;

/**
 * A nuclear weapon kills each unit on its tile and those around it one time in two, and half the people of any city there, and
 *  pollutes the land. A missile defence may stop it. Nobody makes one before the Manhattan Project, and then everybody can.
 */
export const getRules = (game: Game): (Build | Detonated)[] => [
  ...detonatedRules(
    'civ3-unit',
    {
      cityGrowthRegistry: game.cityGrowth,
      cityRegistry: game.cities,
      engine: game.engine,
      randomNumberGenerator: game.rng,
      ruleRegistry: game.rules,
      tileImprovementRegistry: game.tileImprovements,
      unitRegistry: game.units,
    },
    {
      sparesUnits: (): boolean => false,
      Pollution,
      falloutChance: FALLOUT,
      unitChance: UNITS_KILLED,
      vetoes: (unit: Unit, tile: Tile): boolean => {
        if (!isStopped(unit, tile, game)) {
          return false;
        }

        // Told before the detonation is, so that nobody hears of an attack that came to nothing.
        game.engine.emit('unit:nuclear-stopped', unit);

        return true;
      },
    }
  ),

  new Build(
    'civ3-unit:city/build/nuclear-weapons',
    Unit,
    new Criterion(
      (city: City, BuildItem: IConstructor): boolean =>
        unitEntry(BuildItem as unknown as typeof Unit)?.nuclearRange !==
        undefined
    ),
    new Effect(
      (): IBuildCriterion =>
        new Criterion((): boolean => nuclearWeaponsAllowed(game))
    )
  ),
];

export default getRules;
