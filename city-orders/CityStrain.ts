// Moved to base-city-strain: this path re-exports the same classes.
import CityStrain, {
  cityStrains,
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

/**
 * The name games saved before the move kept them under: what those have goes in with the rest, and nothing is kept here.
 */
export const formerStrains = defineExtension('civ3-city-orders:strain', {
  create: (game) => ({
    entries: (): CityStrain[] => [],
    register: (...strains: CityStrain[]): void => {
      // One from before there was propaganda has neither of these.
      strains.forEach((strain) =>
        Object.assign(strain, {
          _swayed: strain['_swayed'] ?? 0,
          _swayedTurns: strain['_swayedTurns'] ?? 0,
        })
      );
      game.extension(cityStrains).register(...strains);
    },
  }),
  disposition: 'state',
});

export default CityStrain;
