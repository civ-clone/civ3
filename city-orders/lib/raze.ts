import { setNation } from '../../unit/lib/nationOf';
import ChoiceMeta from '@civ-clone/core-client/ChoiceMeta';
import City from '@civ-clone/core-city/City';
import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
import Razed from '../Razed';
import Wonder from '@civ-clone/core-wonder/Wonder';
import { Workers } from '../../unit/Units';
import { cityHeritages } from '../../culture/CityHeritage';
import { civ1Distance } from '../../world/lib/civ1Distance';
import { empireCulture } from '../../culture/lib/standing';
import { foreigners } from '../../culture/Foreigners';
import isHuman from '../../difficulty/isHuman';

declare global {
  interface ChoiceMetaDataMap {
    // The city, and whether to raze it: `null` is the answer for somebody who isn't there to give one.
    'city.raze': boolean | null;
  }
}

/** How many of a razed city's people make one lot of Workers. */
export const PEOPLE_A_WORKER = 2;

/** Whether `city` can be razed now: only on the turn it was taken. */
export const canRaze = (
  city: City,
  game: Pick<Game, 'extension' | 'turn'>
): boolean =>
  !city.destroyed() &&
  game.extension(cityHeritages).getByCity(city)?.takenOn() ===
    game.turn.value();

/** Who `city` was taken from this turn, or `null`. */
export const takenFrom = (
  city: City,
  game: Pick<Game, 'extension' | 'turn'>
): Player | null =>
  canRaze(city, game)
    ? game
        .extension(foreigners)
        .getByCity(city)
        .find(
          (entry) =>
            entry.lostOn() === game.turn.value() &&
            entry.player() !== city.player()
        )
        ?.player() ?? null
    : null;

/** Whether its owner can abandon `city`: any but their last. */
export const canAbandon = (city: City, game: Pick<Game, 'cities'>): boolean =>
  !city.destroyed() &&
  game.cities
    .getByPlayer(city.player())
    .some((other) => other !== city && !other.destroyed());

/** Destroys a city just taken from `loser`, and puts half those left in it to work. */
export const raze = (city: City, loser: Player, game: Game): void => {
  const player = city.player(),
    tile = city.tile(),
    workers = Math.floor(
      game.cityGrowth.getByCity(city).size() / PEOPLE_A_WORKER
    ),
    [most] = game
      .extension(foreigners)
      .getByCity(city)
      .filter((entry) => entry.citizens() > 0)
      .sort((a, b) => b.citizens() - a.citizens()),
    nation = most?.player() ?? player;

  city.destroy(null, new Razed(player, loser));

  for (let made = 0; made < workers; made++) {
    const unit = new Workers(null, player, tile, game.rules);

    unit.moves().set(0);
    setNation(unit, nation, game);
  }

  game.engine.emit('city:razed', city, player, loser, workers);
};

/** Has everybody leave `city`, which is gone with them. */
export const abandon = (
  city: City,
  game: Pick<Game, 'cities' | 'engine'>
): boolean => {
  if (!canAbandon(city, game)) {
    return false;
  }

  city.destroy();
  game.engine.emit('city:abandoned', city, city.player());

  return true;
};

const nearest = (city: City, player: Player, game: Pick<Game, 'cities'>) =>
  Math.min(
    ...game.cities
      .getByPlayer(player)
      .filter((other) => other !== city && !other.destroyed())
      .map((other) => civ1Distance(other.tile(), city.tile()))
  );

/** How many times their culture has to be ours for a computer player to expect the city back with them. */
const FAR_AHEAD = 3;

/**
 * Whether a computer player would sooner have the city gone. Nobody has found how the original's decide: here, it is
 *  one with no Wonder, nearer a city of its old owner's than any of its captor's, when their culture is so far ahead
 *  that it would only go back to them.
 */
export const wouldRaze = (
  city: City,
  player: Player,
  loser: Player,
  game: Pick<Game, 'cities' | 'cityImprovements' | 'extension'>
): boolean =>
  canAbandon(city, game) &&
  !game.cityImprovements
    .getByCity(city)
    .some((building) => building instanceof Wonder) &&
  empireCulture(loser, game) >
    FAR_AHEAD * Math.max(1, empireCulture(player, game)) &&
  nearest(city, loser, game) < nearest(city, player, game);

/** Asks a person whether to keep a city they have just taken. They can still raze it later that turn. */
export const askToRaze = async (
  city: City,
  player: Player,
  loser: Player,
  game: Game
): Promise<void> => {
  const [client] = game.clients.getBy('player', player);

  if (client === undefined || !isHuman(player, game.clients)) {
    return;
  }

  const answer = await client.chooseFromList(
    new ChoiceMeta<'city.raze'>([false, true], 'city.raze', city)
  );

  if (answer === true && city.player() === player && canRaze(city, game)) {
    raze(city, loser, game);
  }
};
