import Captured from '@civ-clone/core-city/Rules/Captured';
import City from '@civ-clone/core-city/City';
import Criterion from '@civ-clone/core-rule/Criterion';
import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import High from '@civ-clone/core-rule/Priorities/High';
import Player from '@civ-clone/core-player/Player';
import { isRevolt } from '@civ-clone/base-territory/Revolt';

/** A city that goes over to another civilization takes its garrison with it, and is known to its new owner. */
export const getRules = ({
  playerWorlds,
  units,
}: Pick<Game, 'playerWorlds' | 'units'>): Captured[] => {
  const revolted = new Criterion(
    (city: City, captor: Player, loser: Player, cause): boolean =>
      isRevolt(cause)
  );

  return [
    new Captured(
      'civ3-unit:city/captured/garrison-lost',
      new High(),
      revolted,
      new Effect((city: City, captor: Player, loser: Player): void =>
        units
          .getByTile(city.tile())
          .filter((unit) => unit.player() === loser && !unit.destroyed())
          .forEach((unit) => unit.destroy(captor))
      )
    ),

    // It can be far from anything its new owner has seen, and a city only works tiles its owner knows.
    new Captured(
      'civ3-unit:city/captured/revolt-shows-the-city',
      new High(),
      revolted,
      new Effect((city: City, captor: Player): void =>
        playerWorlds
          .filter((playerWorld) => playerWorld.player() === captor)
          .forEach((playerWorld) =>
            playerWorld.register(city.tile(), ...city.tiles().entries())
          )
      )
    ),
  ];
};

export default getRules;
