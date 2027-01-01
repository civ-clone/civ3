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

const hasAnother = (city: City, { cities }: Pick<Game, 'cities'>): boolean =>
  cities
    .getByPlayer(city.player())
    .some((other) => other !== city && !other.destroyed());

/** Who `city` was taken from this turn, or `null`. */
export const takenFrom = (
  city: City,
  game: Pick<Game, 'extension' | 'turn'>
): Player | null => {
  const heritage = game.extension(cityHeritages).getByCity(city);

  return !city.destroyed() && heritage?.takenOn() === game.turn.value()
    ? heritage.takenFrom()
    : null;
};

/** Whether its owner can raze `city`: only on the turn they took it, and not when it is all they have. */
export const canRaze = (
  city: City,
  game: Pick<Game, 'cities' | 'extension' | 'turn'>
): boolean => takenFrom(city, game) !== null && hasAnother(city, game);

/** Whether its owner can abandon `city`: any but their last, and one just taken is razed instead. */
export const canAbandon = (
  city: City,
  game: Pick<Game, 'cities' | 'extension' | 'turn'>
): boolean =>
  !city.destroyed() && takenFrom(city, game) === null && hasAnother(city, game);

/** Whose people most of those in `city` are: its owner's, unless there are more of another's. */
const nationOfMost = (city: City, game: Game): Player => {
  const others = game.extension(foreigners).getByCity(city),
    own = others.reduce(
      (left, entry) => left - entry.citizens(),
      game.cityGrowth.getByCity(city).size()
    ),
    [most] = [...others].sort((a, b) => b.citizens() - a.citizens());

  return most !== undefined && most.citizens() > own
    ? most.player()
    : city.player();
};

/** Destroys a city just taken, and puts half those left in it to work. */
export const raze = (city: City, game: Game): boolean => {
  const loser = takenFrom(city, game);

  if (loser === null || !canRaze(city, game)) {
    return false;
  }

  const player = city.player(),
    tile = city.tile(),
    workers = Math.floor(
      game.cityGrowth.getByCity(city).size() / PEOPLE_A_WORKER
    ),
    nation = nationOfMost(city, game);

  city.destroy(null, new Razed(player, loser));

  for (let made = 0; made < workers; made++) {
    const unit = new Workers(null, player, tile, game.rules);

    unit.moves().set(0);
    setNation(unit, nation, game);
  }

  game.engine.emit('city:razed', city, player, loser, workers);

  return true;
};

/** Has everybody leave `city`, which is gone with them. */
export const abandon = (
  city: City,
  game: Pick<Game, 'cities' | 'engine' | 'extension' | 'turn'>
): boolean => {
  if (!canAbandon(city, game)) {
    return false;
  }

  city.destroy();
  game.engine.emit('city:deserted', city, city.player());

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
  hasAnother(city, game) &&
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

  if (
    !canRaze(city, game) ||
    client === undefined ||
    !isHuman(player, game.clients)
  ) {
    return;
  }

  const answer = await client.chooseFromList(
    new ChoiceMeta<'city.raze'>([false, true], 'city.raze', { city })
  );

  // It may have changed hands again before they answered.
  if (
    answer === true &&
    city.player() === player &&
    takenFrom(city, game) === loser
  ) {
    raze(city, game);
  }
};
