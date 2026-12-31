import Created from '@civ-clone/core-unit/Rules/Created';
import Effect from '@civ-clone/core-rule/Effect';
import Low from '@civ-clone/core-rule/Priorities/Low';
import Unit from '@civ-clone/core-unit/Unit';
import contactMaker, { ContactDependencies } from '../../lib/contact';

export const getRules = (dependencies: ContactDependencies): Created[] => [
  new Created(
    'civ3-diplomacy:unit/created/contact',
    new Low(),
    new Effect((unit: Unit): void => contactMaker(dependencies).lookRound(unit))
  ),
];

export default getRules;
