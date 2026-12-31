import { WONDERS, startTheirs, stillToCome } from '../../lib/only';
import City from '@civ-clone/core-city/City';
import CityImprovement from '@civ-clone/core-city-improvement/CityImprovement';
import Civilization from '@civ-clone/core-civilization/Civilization';
import Created from '@civ-clone/core-city-improvement/Rules/Created';
import Criterion from '@civ-clone/core-rule/Criterion';
import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
import { cityHeritages } from '../../../culture/CityHeritage';
import { civilizationEntry } from '../../../civilization/civilizationTable';
import { wonderTable } from '../../../wonder/wonderTable';

/** Whether the Great Wonders `player` built, and still has, are between them for both of what they're good at. */
export const wondersSuit = (
  player: Player,
  game: Pick<Game, 'cities' | 'extension'>
): boolean => {
  const traits =
      civilizationEntry(
        player.civilization()?.constructor as typeof Civilization
      )?.traits ?? [],
    heritages = game.extension(cityHeritages),
    built = game.cities
      .getByPlayer(player)
      .filter((city: City) => !city.destroyed())
      .flatMap((city) =>
        wonderTable.filter(
          ({ building }) =>
            (heritages.getByCity(city)?.builtIn(building.name) ?? null) !== null
        )
      );

  return (
    traits.length > 0 &&
    traits.every((trait) =>
      built.some((wonder) => wonder.traits?.includes(trait))
    )
  );
};

export const getRules = (game: Game): Created[] => [
  new Created(
    'civ3-golden-age:city-improvement/created/golden-age',
    new Criterion((building: CityImprovement): boolean =>
      wonderTable.some((entry) => entry.building === building.constructor)
    ),
    new Criterion((building: CityImprovement): boolean =>
      stillToCome(building.city().player(), game)
    ),
    new Effect((building: CityImprovement): void => {
      const player = building.city().player();

      if (wondersSuit(player, game)) {
        startTheirs(player, WONDERS, game);
      }
    })
  ),
];

export default getRules;
