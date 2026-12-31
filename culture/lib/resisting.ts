import City from '@civ-clone/core-city/City';
import { Game } from '@civ-clone/core-game';
import { foreigners } from '../Foreigners';

/** How many of a city's people resist those who took it: they neither work, eat nor take sides. */
export const resisting = (city: City, game: Pick<Game, 'extension'>): number =>
  game
    .extension(foreigners)
    .getByCity(city)
    .reduce((total, entry) => total + entry.resisting(), 0);

export default resisting;
