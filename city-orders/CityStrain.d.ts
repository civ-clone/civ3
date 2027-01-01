import CityStrain, {
  CityStrainRegistry,
} from '@civ-clone/base-city-strain/CityStrain';
export {
  CityStrain,
  CityStrainRegistry,
  cityStrains,
} from '@civ-clone/base-city-strain/CityStrain';
/** For how many turns each citizen spent or drafted makes one of those left unhappy. */
export declare const TURNS_A_CITIZEN = 20;
/**
 * For how many turns those a rival's propaganda won over in vain are unhappy. Ours: players who tested the original's
 *  espionage found that they are for a while, and not for how long.
 */
export declare const TURNS_SWAYED = 5;
/** Where games saved before the move kept them, so that those still load. What they held against their owner then is forgotten. */
export declare const formerStrains: import('@civ-clone/core-game/Extension').Extension<CityStrainRegistry>;
export default CityStrain;
