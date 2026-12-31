import Captured from '@civ-clone/core-city/Rules/Captured';
import City from '@civ-clone/core-city/City';
import Destroyed from '@civ-clone/core-city/Rules/Destroyed';
import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import Transferred from '@civ-clone/core-city/Rules/Transferred';
import { cityStrains } from '../../CityStrain';

/** What a city's people held against one owner, they don't hold against the next. */
export const getRules = (
  game: Pick<Game, 'extension'>
): (Captured | Destroyed | Transferred)[] => {
  const forget = new Effect((city: City): void => {
    const strain = game.extension(cityStrains).getByCity(city);

    if (strain !== null) {
      game.extension(cityStrains).unregister(strain);
    }
  });

  return [
    new Captured('civ3-city-orders:city/captured/strain', forget),
    new Destroyed('civ3-city-orders:city/destroyed/strain', forget),
    new Transferred('civ3-city-orders:city/transferred/strain', forget),
  ];
};

export default getRules;
