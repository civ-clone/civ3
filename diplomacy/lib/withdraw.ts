import City from '@civ-clone/core-city/City';
import Dependencies from './Dependencies';
import Player from '@civ-clone/core-player/Player';
import Unit from '@civ-clone/core-unit/Unit';
import { civ1Distance } from '../../world/lib/civ1Distance';
import { holderOf } from '@civ-clone/core-territory/TileOwner';
import isHuman from '../../difficulty/isHuman';
import { levelOf } from '../../difficulty/level';

// How near a city a computer player's unit is withdrawn from: the squares the city can work.
const WITHDRAWN_WITHIN = 2;

export const unitsToWithdraw = (
  dependencies: Dependencies,
  person: Player,
  computer: Player
): Unit[] => {
  const cities = dependencies.cityRegistry
    .entries()
    .filter((city: City): boolean => !city.destroyed());

  return dependencies.unitRegistry
    .getByPlayer(computer)
    .filter((unit: Unit): boolean => {
      if (unit.destroyed()) {
        return false;
      }

      const holder = holderOf(unit.tile());

      if (holder !== null) {
        return holder === person;
      }

      let nearest: City | null = null,
        least = Infinity;

      cities.forEach((city: City): void => {
        const distance = civ1Distance(unit.tile(), city.tile());

        if (distance < least) {
          [nearest, least] = [city, distance];
        }
      });

      return (
        nearest !== null &&
        (nearest as City).player() === person &&
        least <= WITHDRAWN_WITHIN
      );
    });
};

export const withdrawOnPeace = (
  dependencies: Dependencies,
  player: Player,
  other: Player
): void => {
  if (levelOf(dependencies.gameDifficultyRegistry) !== 0) {
    return;
  }

  const [playerIsHuman, otherIsHuman] = [player, other].map((each) =>
    isHuman(each, dependencies.clientRegistry)
  );

  if (playerIsHuman === otherIsHuman) {
    return;
  }

  const [person, computer] = playerIsHuman ? [player, other] : [other, player];

  // All of them are found before any is removed: a ship's cargo goes down with it, and is on the list already.
  unitsToWithdraw(dependencies, person, computer).forEach(
    (unit: Unit): void => {
      if (!unit.destroyed()) {
        unit.destroy();
      }
    }
  );
};

export default withdrawOnPeace;
