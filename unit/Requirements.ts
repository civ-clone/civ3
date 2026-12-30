import {
  Condition,
  Requirement,
  table,
} from '@civ-clone/core-requirement/Requirement';
import { Irrigation } from '../world/TileImprovements';
import { Naval } from './Types';
import TerrainFeature from '@civ-clone/core-terrain-feature/TerrainFeature';
import Unit from '@civ-clone/core-unit/Unit';
import requiredAdvances from './lib/requiredAdvances';
import { unitTable } from './unitTable';

// What Civilization III's units need and what replaces them, as the entries `Rules/City/build` makes its rules from.

/** The advance a city's player needs before it can build each unit: one rule each. */
export const requiresAdvance: Requirement[] = table(
  'civ3-unit:city/build/requires-advance',
  'requires',
  requiredAdvances
);

/** The resources a city must be joined to, all of them, before it can build each unit: one rule each. */
export const requiresResources: Requirement[] = unitTable
  .filter(({ resources }) => resources !== undefined)
  .map(
    ({ unit, resources }) =>
      new Requirement({
        id: `civ3-unit:city/build/requires-resources/${unit.name}`,
        subject: unit,
        relation: 'requires',
        targets: resources as (typeof TerrainFeature)[],
        range: 'city',
      })
  );

/**
 * The unit each upgrades to: what a city that can build the one no longer offers the other for. The Civilopedia reads
 *  these. The rule is `Rules/City/build`'s, as it goes by the player's civilization.
 */
export const replacedBy: Requirement[] = table(
  'civ3-unit:unit/replaced-by',
  'replacedBy',
  unitTable.flatMap(({ unit, upgradesTo }): [typeof Unit, typeof Unit][] =>
    upgradesTo === undefined ? [] : [[unit, upgradesTo]]
  )
);

/** A city on the coast, which `Rules/City/build`'s own rule decides. */
export const coastalCity = new Condition('civ3-unit:coastal-city');

/** Ships are only built in a coastal city. The rule is written by hand; this entry names it for the civilopedia. */
export const navalNeedsCoast = new Requirement({
  id: 'civ3-unit:city/build/naval-needs-coast',
  subject: Naval,
  relation: 'requires',
  targets: [coastalCity],
  range: 'city',
});

/** The entries `Rules/City/build`'s deriver makes rules from, in the order the rules were always registered. */
export const buildRequirements: Requirement[] = [
  ...requiresAdvance,
  ...requiresResources,
];

/**
 * A River, or River or water beside the tile, or irrigated land beside it that isn't a city, which `Rules/Unit/action`'s
 * own rule decides.
 */
export const waterNearby = new Condition('civ3-unit:water-nearby');

/**
 * A Worker irrigates only with water nearby. The action's rule (`civ3-unit:unit/action/improvement/Irrigation`) is
 * written by hand, and asks civ1-world's entries for the terrain; this entry names the water for the civilopedia. It
 * has an id of its own, as that rule refuses for other reasons too.
 */
export const irrigationNeedsWater = new Requirement({
  id: 'civ3-unit:unit/action/improvement/Irrigation/water-nearby',
  subject: Irrigation,
  relation: 'requires',
  targets: [waterNearby],
  range: 'tile',
});

/** The entries that only describe: no rule is made from them. */
export const describedRequirements: Requirement[] = [
  navalNeedsCoast,
  ...replacedBy,
  irrigationNeedsWater,
];

export default buildRequirements;
