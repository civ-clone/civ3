// Moved to base-city-strain: this path re-exports the same classes.
import CityStrain, {
  CityStrainRegistry,
} from '@civ-clone/base-city-strain/CityStrain';
import { defineExtension } from '@civ-clone/core-game/Extension';

export {
  CityStrain,
  CityStrainRegistry,
  cityStrains,
} from '@civ-clone/base-city-strain/CityStrain';

/** For how many turns each citizen spent or drafted makes one of those left unhappy. */
export const TURNS_A_CITIZEN = 20;

/**
 * For how many turns those a rival's propaganda won over in vain are unhappy. Ours: players who tested the original's
 *  espionage found that they are for a while, and not for how long.
 */
export const TURNS_SWAYED = 5;

/** Where games saved before the move kept them, so that those still load. What they held against their owner then is forgotten. */
export const formerStrains = defineExtension('civ3-city-orders:strain', {
  create: () => new CityStrainRegistry(),
  disposition: 'state',
});

export default CityStrain;
