import City from '@civ-clone/core-city/City';
import Criterion from '@civ-clone/core-rule/Criterion';
import Effect from '@civ-clone/core-rule/Effect';
import { Food } from '../../../world/Yields';
import { Game } from '@civ-clone/core-game';
import Priority from '@civ-clone/core-rule/Priority';
import { Low } from '@civ-clone/core-rule/Priorities';
import Player from '@civ-clone/core-player/Player';
import TurnStart from '@civ-clone/core-player/Rules/TurnStart';
import isBarbarian from '@civ-clone/base-civilization-barbarian/isBarbarian';
import isHuman from '../../../difficulty/isHuman';
import { reassignWorkers } from '../../../city/lib/assignWorkers';
import { reduceYield } from '@civ-clone/core-yield/lib/reduceYields';

/** A city with less food than this to spare looks for better tiles to work. */
export const HUNGRY = 2;

/**
 * The shared computer players find work for a new citizen, and never move one: here, a city that hardly grows places
 *  them all afresh, as better tiles have been found or made since.
 */
export const getRules = (game: Game): TurnStart[] => [
  new TurnStart(
    'civ3-computer-player:player/turn-start/rearrange',
    // After every city's state is settled for the turn, which is `Low`.
    new Priority(new Low().value() + 1),
    new Criterion(
      (player: Player): boolean =>
        !isBarbarian(player) && !isHuman(player, game.clients)
    ),
    new Effect((player: Player): void =>
      game.cities
        .getByPlayer(player)
        .filter((city: City) => reduceYield(city.yields(), Food) < HUNGRY)
        .forEach((city: City): void =>
          reassignWorkers(
            city,
            game.playerWorlds,
            game.cityGrowth,
            game.workedTiles,
            game.specialists,
            game.availableSpecialists,
            game.rules
          )
        )
    )
  ),
];

export default getRules;
