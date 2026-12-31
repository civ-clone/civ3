import { Target, buildingsAndPeople } from './targets';
import { Game } from '@civ-clone/core-game';
import { SmartWeapons } from '../../science/Advances';
import Tile from '@civ-clone/core-world/Tile';
import Unit from '@civ-clone/core-unit/Unit';
import isEnemy from './enemies';
import { isAircraft } from './aircraft';
import { unitEntry } from '../../unit/unitTable';

/** Whether `unit` can pick what it bombs: an aircraft made for it, once its player has Smart Weapons. */
export const isPrecise = (
  unit: Unit,
  { playerResearch }: Pick<Game, 'playerResearch'>
): boolean =>
  isAircraft(unit) &&
  (unitEntry(unit)?.abilities?.includes('stealthAttack') ?? false) &&
  playerResearch.getByPlayer(unit.player()).completed(SmartWeapons);

/** What a precision strike on `tile` is aimed at: a city's buildings, and its people only once it has none left. */
export const precisionTargetsOn = (
  unit: Unit,
  tile: Tile,
  game: Game
): Target[][] => {
  const city = game.cities.getByTile(tile);

  return city === null || !isEnemy(unit.player(), city.player(), game)
    ? []
    : buildingsAndPeople(city, game).slice(0, 1);
};
