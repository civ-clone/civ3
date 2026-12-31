import Captured from '@civ-clone/core-city/Rules/Captured';
import City from '@civ-clone/core-city/City';
import Criterion from '@civ-clone/core-rule/Criterion';
import Effect from '@civ-clone/core-rule/Effect';
import Low from '@civ-clone/core-rule/Priorities/Low';
import Player from '@civ-clone/core-player/Player';
import isBarbarian from '@civ-clone/base-civilization-barbarian/isBarbarian';

/** Barbarians don't keep a city they take: they sack it, and it is gone. */
export const getRules = (): Captured[] => [
  new Captured(
    'civ3-barbarians:city/captured/sack',
    // Once it has been plundered, and may have been destroyed already.
    new Low(),
    new Criterion((city: City, captor: Player): boolean => isBarbarian(captor)),
    new Effect((city: City, captor: Player): void => {
      if (!city.destroyed()) {
        city.destroy(captor);
      }
    })
  ),
];

export default getRules;
