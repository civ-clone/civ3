import { canCapture, captureAll, isUndefended } from '../../lib/capture';
import { forgetNation, isForeign, nationOf } from '../../lib/nationOf';
import breakPeace, { endPeace, hasEnemy } from '../../lib/breakPeace';
import { JoinCity, Move } from '../../Actions';
import Action from '@civ-clone/core-unit/Action';
import Captured from '@civ-clone/core-city/Rules/Captured';
import City from '@civ-clone/core-city/City';
import Criterion from '@civ-clone/core-rule/Criterion';
import Destroyed from '@civ-clone/core-unit/Rules/Destroyed';
import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import { High } from '@civ-clone/core-rule/Priorities';
import Moved from '@civ-clone/core-unit/Rules/Moved';
import Player from '@civ-clone/core-player/Player';
import Unit from '@civ-clone/core-unit/Unit';
import { Unopposed } from '@civ-clone/base-unit-action-attack/Attack';
import { canEnterCriterion } from '@civ-clone/core-unit/Rules/CanEnter';
import { foreigners } from '../../../culture/Foreigners';
import { isRevolt } from '@civ-clone/base-territory/Revolt';

/**
 * Whoever attacks units that can't defend themselves walks in among them and has them: Workers and guns that its player
 *  can use, and Settlers as Workers. They stay what they were, so they work half as fast and cost nothing to keep.
 */
export const getRules = (
  game: Game
): (Captured | Destroyed | Moved | Unopposed)[] => {
  const canEnter = canEnterCriterion(game.rules);

  return [
    new Unopposed(
      'civ3-unit:unit/unopposed/capture',
      new Criterion(
        (unit: Unit, defender: Unit, action: Action): boolean =>
          canCapture(unit) &&
          !action.to().isWater() &&
          // Whoever takes a city has those in it with it.
          game.cities.getByTile(action.to()) === null &&
          isUndefended(action.to(), unit.player(), game) &&
          canEnter.validate(unit, action.to(), action.from())
      ),
      new Effect((unit: Unit, defender: Unit, action: Action): boolean => {
        // A battle would have ended the peace as it was fought.
        if (hasEnemy(action)) {
          breakPeace(unit, action, game.interactions, game.rules);
        }

        // Nor is it kept with anybody else who has somebody there.
        game.units
          .getByTile(action.to())
          .map((other) => other.player())
          .filter((other) => other !== unit.player())
          .forEach((other) =>
            endPeace(unit.player(), other, game.interactions)
          );

        captureAll(unit, action.to(), game);
        unit.action(new Move(action.from(), action.to(), unit, game.rules));

        return true;
      })
    ),

    new Captured(
      'civ3-unit:city/captured/capture-units',
      new High(),
      new Criterion(
        (city: City, captor: Player, loser: Player, cause: unknown): boolean =>
          !isRevolt(cause)
      ),
      new Effect((city: City, captor: Player): void => {
        const by = game.units
          .getByTile(city.tile())
          .find((unit) => unit.player() === captor && canCapture(unit));

        if (by !== undefined) {
          captureAll(by, city.tile(), game);
        }
      })
    ),

    new Destroyed(
      'civ3-unit:unit/destroyed/forget-nation',
      new Effect((unit: Unit): void => forgetNation(unit, game))
    ),

    // Those who join a city are foreign there too.
    new Moved(
      'civ3-unit:unit/moved/foreigners-join-city',
      new Criterion(
        (unit: Unit, action: Action): boolean =>
          action instanceof JoinCity && isForeign(unit, game)
      ),
      new Effect((unit: Unit, action: Action): void => {
        const city = game.cities.getByTile(action.from());

        if (city === null) {
          return;
        }

        const people = game
          .extension(foreigners)
          .forPlayer(city, nationOf(unit, game));

        people.setCitizens(people.citizens() + 1);
      })
    ),
  ];
};

export default getRules;
