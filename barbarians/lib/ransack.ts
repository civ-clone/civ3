import { Gold } from '@civ-clone/library-city/Yields';
import City from '@civ-clone/core-city/City';
import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
import { plunderShare } from '../../city/Rules/City/plunder';

export type RansackGame = Pick<
  Game,
  'cities' | 'cityBuilds' | 'cityGrowth' | 'engine' | 'playerTreasuries' | 'rng'
>;

/**
 * Barbarians who get into `city` don't keep it. They make off with the city's share of its player's gold, or wreck what it
 *  was building, by chance where there are both. The sources say no more than that: the share is what a civilization
 *  would plunder by taking it.
 */
export const ransack = (
  city: City,
  barbarians: Player,
  game: RansackGame
): void => {
  const owner = city.player(),
    sizeOf = (each: City): number => game.cityGrowth.getByCity(each).size(),
    treasury = game.playerTreasuries
      .getByPlayer(owner)
      .find((treasury) => treasury.yield() === Gold),
    held = treasury?.value() ?? 0,
    gold = Math.min(
      held,
      Math.max(
        0,
        plunderShare(
          sizeOf(city),
          held,
          game.cities
            .getByPlayer(owner)
            .reduce((total, each) => total + sizeOf(each), 0)
        )
      )
    ),
    progress = game.cityBuilds.getByCity(city).progress(),
    shields = progress.value(),
    takesGold = gold > 0 && (shields <= 0 || game.rng() < 0.5);

  if (takesGold) {
    treasury!.subtract(gold);
  } else if (shields > 0) {
    progress.set(0);
  }

  game.engine.emit('city:ransacked', city, barbarians, {
    gold: takesGold ? gold : 0,
    shields: takesGold ? 0 : Math.max(0, shields),
  });
};

export default ransack;
