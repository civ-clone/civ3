import { WarHappiness, WarUnhappiness } from '../../Yields';
import City from '@civ-clone/core-city/City';
import CityYield from '@civ-clone/core-city/Rules/Yield';
import Criterion from '@civ-clone/core-rule/Criterion';
import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import Yield from '@civ-clone/core-yield/Yield';
import {
  activeBuildings,
  allBuildings,
  playerHas,
} from '../../../city-improvement/lib/buildings';
import governmentOf from '../../../government/lib/governmentOf';
import { percentFrom } from '../../lib/points';
import resisting from '../../../culture/lib/resisting';
import { warWeariness } from '../../WarWeariness';

const calmsEverywhere = allBuildings.filter(
  ({ warWearinessEverywhere }) => warWearinessEverywhere !== undefined
);

/** How many of a city's citizens its owner's wars make unhappy, or, fewer than none, happy. */
export const wearyIn = (city: City, game: Game): number => {
  const player = city.player(),
    wars = game
      .extension(warWeariness)
      .getByPlayer(player)
      .filter((war) => war.points() !== 0);

  if (wars.length === 0) {
    return 0;
  }

  const size = game.cityGrowth.getByCity(city).size() - resisting(city, game),
    minded = governmentOf(player, game).warWeariness,
    share = (percent: number): number =>
      Math.sign(percent) * Math.floor((size * Math.abs(percent)) / 100),
    counts = wars.map((war) => share(percentFrom(war.points(), minded))),
    weary = counts
      .filter((count) => count > 0)
      .reduce((total, count) => total + count, 0);

  if (weary === 0) {
    return Math.min(0, ...counts);
  }

  const calmed =
    activeBuildings(city, game).reduce(
      (total, { entry }) => total + share(entry.warWearinessPercent ?? 0),
      0
    ) +
    calmsEverywhere
      .filter((entry) => playerHas(player, entry, game) !== null)
      .reduce((total, entry) => total + entry.warWearinessEverywhere!, 0);

  return Math.min(size, Math.max(0, weary - calmed));
};

export const getRules = (game: Game): CityYield[] => [
  new CityYield(
    'civ3-war-weariness:city/yield/war',
    new Criterion(
      (city: City): boolean =>
        game.extension(warWeariness).getByPlayer(city.player()).length > 0
    ),
    new Effect((city: City): Yield[] => {
      const weary = wearyIn(city, game);

      return weary > 0
        ? [new WarUnhappiness(weary)]
        : weary < 0
        ? [new WarHappiness(-weary)]
        : [];
    })
  ),
];

export default getRules;
