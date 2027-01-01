import { CivilizationEntry } from './civilizationTable';
import { TraitRegistry } from '@civ-clone/core-civilization/TraitRegistry';
import Leader from '@civ-clone/core-civilization/Leader';
import Trait from '@civ-clone/core-civilization/Trait';
type LeaderTrait = new (LeaderType: typeof Leader) => Trait;
/**
 * How a computer player's leader behaves, from what the rules say of its civilization. The rules give only how ready it
 *  is to fight (`aggression`); how it settles and how it arms follow what the civilization is good at.
 */
export declare const leaderTraits: ({
  aggression,
  traits,
}: CivilizationEntry) => LeaderTrait[];
export declare const registerTraits: (traitRegistry?: TraitRegistry) => void;
export default registerTraits;
