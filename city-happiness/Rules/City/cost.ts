import {
  CityImprovementContent,
  Luxuries,
  LuxuryHappiness,
  Unhappiness,
} from '../../Yields';
import City from '@civ-clone/core-city/City';
import Cost from '@civ-clone/core-city/Rules/Cost';
import Criterion from '@civ-clone/core-rule/Criterion';
import Description from '@civ-clone/core-rule/Description';
import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import High from '@civ-clone/core-rule/Priorities/High';
import { Low } from '@civ-clone/core-rule/Priorities';
import Priority from '@civ-clone/core-rule/Priority';
import Yield from '@civ-clone/core-yield/Yield';
import { allBuildings } from '../../../city-improvement/lib/buildings';
import contentIn from '../../lib/content';
import governmentOf from '../../../government/lib/governmentOf';
import luxuryFaces from '../../lib/luxuries';
import { martialLaw } from '@civ-clone/base-government-martial-law/lib/martialLaw';
import { reduceYield } from '@civ-clone/core-yield/lib/reduceYields';

const isUnhappy = new Criterion(
  (city: City, yields: Yield[]): boolean => reduceYield(yields, Unhappiness) > 0
);

export const getRules = (game: Game): Cost[] => [
  // Each commerce spent on luxuries, and each Entertainer, is a happy face.
  new Cost(
    'civ3-city-happiness:city/cost/luxury-spending',
    new High(),
    new Effect(
      (city: City, yields: Yield[]): Yield =>
        new LuxuryHappiness(reduceYield(yields, Luxuries), Luxuries.name)
    )
  ),

  new Cost(
    'civ3-city-happiness:city/cost/luxuries',
    new High(),
    new Effect((city: City): Yield[] =>
      luxuryFaces(city, game).map(
        ([Resource, faces]) => new LuxuryHappiness(faces, Resource.name)
      )
    ),
    new Description(
      ...allBuildings
        .filter(({ luxuryTrade }) => luxuryTrade)
        .map(({ building }) => ({ type: 'luxury_trade', subject: building }))
    )
  ),

  // What a building has over, once nobody is unhappy, is lost.
  new Cost(
    'civ3-city-happiness:city/cost/buildings',
    new Low(),
    isUnhappy,
    new Effect((city: City, yields: Yield[]): Yield[] => {
      let left = reduceYield(yields, Unhappiness);

      return contentIn(city, game).flatMap(([source, citizens]) => {
        const calmed = Math.min(citizens, left);

        left -= calmed;

        return calmed > 0 ? [new CityImprovementContent(calmed, source)] : [];
      });
    }),
    new Description(
      ...allBuildings
        .filter(({ content = 0 }) => content > 0)
        .map(({ building, content }) => ({
          type: 'content',
          subject: building,
          value: content!,
        })),
      ...allBuildings
        .filter(({ contentElsewhere = 0 }) => contentElsewhere > 0)
        .map(({ building, contentElsewhere, continentOnly }) => ({
          type: 'content',
          subject: building,
          value: contentElsewhere!,
          scope: continentOnly ? 'continent' : 'player',
        }))
    )
  ),

  // The military police, for whoever the buildings leave unhappy: units that can attack, as many as the government has.
  new Cost(
    'civ3-city-happiness:city/cost/military-police',
    new Priority(3500),
    new Criterion(
      (city: City): boolean =>
        governmentOf(city.player(), game).militaryPolice > 0
    ),
    isUnhappy,
    new Effect(
      (city: City, yields: Yield[]): Yield[] =>
        martialLaw(
          city,
          reduceYield(yields, Unhappiness),
          {
            maximumUnits: governmentOf(city.player(), game).militaryPolice,
            perUnit: 1,
          },
          undefined,
          game.units
        ) as Yield[]
    )
  ),
];

export default getRules;
