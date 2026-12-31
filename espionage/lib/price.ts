import {
  Caution,
  MissionEntry,
  MissionName,
  cautionPrice,
  missionEntry,
} from './missions';
import City from '@civ-clone/core-city/City';
import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
import civ1Distance from '../../world/lib/civ1Distance';
import currentWorld from '../../world/lib/currentWorld';
import { empireCulture } from '../../culture/lib/standing';
import { sizeClass } from '../../city/lib/size';
import { worldSizeOf } from '../../world/lib/worldSize';

const sizeOf = (city: City, { cityGrowth }: Pick<Game, 'cityGrowth'>): number =>
  cityGrowth.getByCity(city).size();

/** What each mission's own cost is multiplied by, and what is added to it. */
const counts: Record<
  MissionName,
  (city: City, player: Player, game: Game) => { times?: number; plus?: number }
> = {
  embassy: (city, _player, game) => ({ plus: sizeOf(city, game) }),
  investigate: (city, _player, game) => ({ times: sizeOf(city, game) }),
  'steal-technology': (city, _player, game) => ({
    times:
      (game.playerResearch.getByPlayer(city.player()).complete().length *
        worldSizeOf(currentWorld(game.landMasses)).techRate) /
      100,
  }),
  'steal-map': (city) => ({
    times: (city.tile().map().width() + city.tile().map().height()) / 2,
  }),
  'plant-spy': () => ({}),
  'steal-plans': (city, _player, game) => ({
    times: game.units
      .getByPlayer(city.player())
      .filter((unit) => !unit.destroyed()).length,
  }),
  propaganda: (city, player, game) => ({
    times:
      sizeOf(city, game) *
      (1 +
        empireCulture(city.player(), game) /
          Math.max(1, empireCulture(player, game))),
  }),
  sabotage: (city, _player, game) => ({
    times: game.cityBuilds.getByCity(city).progress().value(),
  }),
  'expose-spy': () => ({}),
};

/**
 * What a mission in `city` costs `player`, in gold: more the further it is from their nearest city, and the larger it is.
 *  As players' study of the original has it (https://civfanatics.com/?p=283), with the rules file's own costs.
 */
export const missionPrice = (
  { name, cost }: MissionEntry,
  city: City,
  player: Player,
  caution: Caution,
  game: Game
): number => {
  const { times = 1, plus = 0 } = counts[name](city, player, game),
    distances = game.cities
      .getByPlayer(player)
      .filter((own) => !own.destroyed())
      .map((own) => civ1Distance(own.tile(), city.tile())),
    distance = distances.length > 0 ? Math.min(...distances) : 0;

  return Math.floor(
    (distance * (sizeClass(sizeOf(city, game)) + 1) + cost * times + plus) *
      (missionEntry(name)!.risky ? cautionPrice[caution] : 1)
  );
};

export default missionPrice;
