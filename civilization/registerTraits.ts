import {
  Aggressive,
  Civilized,
  Expansionist,
  Friendly,
  Militaristic,
  NormalAggression,
  NormalDevelopment,
  NormalMilitarism,
  Perfectionist,
} from './Traits';
import { CivilizationEntry, civilizationTable } from './civilizationTable';
import {
  TraitRegistry,
  instance as traitRegistryInstance,
} from '@civ-clone/core-civilization/TraitRegistry';
import Leader from '@civ-clone/core-civilization/Leader';
import Trait from '@civ-clone/core-civilization/Trait';

type LeaderTrait = new (LeaderType: typeof Leader) => Trait;

/**
 * How a computer player's leader behaves, from what the rules say of its civilization. The rules give only how ready it
 *  is to fight (`aggression`); how it settles and how it arms follow what the civilization is good at.
 */
export const leaderTraits = ({
  aggression,
  traits,
}: CivilizationEntry): LeaderTrait[] => [
  aggression > 0 ? Aggressive : aggression < 0 ? Friendly : NormalAggression,
  traits.includes('expansionist') || traits.includes('seafaring')
    ? Expansionist
    : traits.includes('scientific') || traits.includes('religious')
    ? Perfectionist
    : NormalDevelopment,
  traits.includes('militaristic')
    ? Militaristic
    : traits.includes('scientific') || traits.includes('commercial')
    ? Civilized
    : NormalMilitarism,
];

export const registerTraits = (
  traitRegistry: TraitRegistry = traitRegistryInstance
): void =>
  civilizationTable.forEach((entry): void =>
    leaderTraits(entry).forEach((TraitType): void =>
      traitRegistry.register(new TraitType(entry.leader))
    )
  );

export default registerTraits;
