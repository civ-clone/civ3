import ComputerLaunch from '@civ-clone/base-spaceship/lib/Rules/ComputerLaunch';
import ComputerSpaceshipPart from '@civ-clone/base-spaceship/lib/Rules/ComputerSpaceshipPart';
import Effect from '@civ-clone/core-rule/Effect';
import Part from '@civ-clone/core-spaceship/Part';
import Spaceship from '@civ-clone/core-spaceship/Spaceship';
import partTable from '../../partTable';

/** A computer player builds the dearest part it can that no city of its is building, and launches when it may. */
export const getRules = (): (ComputerLaunch | ComputerSpaceshipPart)[] => [
  new ComputerSpaceshipPart(
    'civ3-spaceship:spaceship/computer/part',
    new Effect(
      (
        spaceship: Spaceship,
        available: (typeof Part)[],
        building: (typeof Part)[]
      ): typeof Part | null =>
        [...partTable]
          .sort((a, b) => b.cost - a.cost)
          .find(
            ({ part }) => available.includes(part) && !building.includes(part)
          )?.part ?? null
    )
  ),
  new ComputerLaunch(
    'civ3-spaceship:spaceship/computer/launch',
    new Effect((spaceship: Spaceship): boolean => spaceship.launchable())
  ),
];

export default getRules;
