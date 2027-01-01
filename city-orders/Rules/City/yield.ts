import {
  DraftUnhappiness,
  HurryUnhappiness,
  PropagandaUnhappiness,
} from '../../Yields';
import { TURNS_A_CITIZEN, cityStrains } from '../../CityStrain';
import City from '@civ-clone/core-city/City';
import CityYield from '@civ-clone/core-city/Rules/Yield';
import Criterion from '@civ-clone/core-rule/Criterion';
import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import Yield from '@civ-clone/core-yield/Yield';

/** One citizen is unhappy for every citizen spent or drafted that is still remembered, and every one won over by propaganda. */
export const getRules = (game: Game): CityYield[] => [
  new CityYield(
    'civ3-city-orders:city/yield/strain',
    new Criterion(
      (city: City): boolean =>
        game.extension(cityStrains).getByCity(city) !== null
    ),
    new Effect((city: City): Yield[] => {
      const strain = game.extension(cityStrains).getByCity(city)!,
        size = game.cityGrowth.getByCity(city).size(),
        unhappy = (turns: number): number =>
          Math.min(size, Math.ceil(turns / TURNS_A_CITIZEN));

      return [
        new HurryUnhappiness(unhappy(strain.hurried())),
        new DraftUnhappiness(unhappy(strain.drafted())),
        new PropagandaUnhappiness(Math.min(size, strain.swayed())),
      ].filter((face) => face.value() > 0);
    })
  ),
];

export default getRules;
