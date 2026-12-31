import City from '@civ-clone/core-city/City';
import Criterion from '@civ-clone/core-rule/Criterion';
import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import { Low } from '@civ-clone/core-rule/Priorities';
import { Land } from '../../../unit/Types';
import NonCombatant from '@civ-clone/base-unit-trait-non-combatant/NonCombatant';
import Player from '@civ-clone/core-player/Player';
import TurnStart from '@civ-clone/core-player/Rules/TurnStart';
import Unit from '@civ-clone/core-unit/Unit';
import draft from '../../../city-orders/lib/draft';
import hurryWithCitizens from '../../../city-orders/lib/hurry';
import isBarbarian from '@civ-clone/base-civilization-barbarian/isBarbarian';
import { isBuying } from '@civ-clone/base-treasury/lib/buy';
import { canSee } from '../../../bombard/lib/sight';
import isEnemy from '../../../bombard/lib/enemies';
import isHuman from '../../../difficulty/isHuman';

/** How near an enemy is to be a threat to a city, and how many defenders are enough. */
const NEAR = 2;
const ENOUGH = 2;

/**
 * A computer player whose city has an enemy at its gates, and too few to hold it, drafts somebody, or spends people to
 *  finish the unit it is building.
 */
export const getRules = (game: Game): TurnStart[] => [
  new TurnStart(
    'civ3-computer-player:player/turn-start/emergency',
    new Low(),
    new Criterion(
      (player: Player): boolean =>
        !isBarbarian(player) && !isHuman(player, game.clients)
    ),
    new Effect((player: Player): void =>
      game.cities.getByPlayer(player).forEach((city: City): void => {
        const defenders = game.units
          .getByTile(city.tile())
          .filter(
            (unit: Unit): boolean =>
              unit.player() === player &&
              unit instanceof Land &&
              !unit.hasTrait(NonCombatant) &&
              unit.defence().value() > 0
          );

        if (defenders.length >= ENOUGH) {
          return;
        }

        const threats = city
          .tile()
          .getSurroundingArea(NEAR)
          .entries()
          .map((tile) => ({
            tile,
            attackers: game.units
              .getByTile(tile)
              .filter(
                (unit: Unit): boolean =>
                  unit instanceof Land &&
                  unit.attack().value() > 0 &&
                  isEnemy(player, unit.player(), game)
              ).length,
          }))
          .filter(
            ({ attackers, tile }) => attackers > 0 && canSee(player, tile, game)
          )
          .reduce((total, { attackers }) => total + attackers, 0);

        if (threats <= defenders.length || draft(city, game) !== null) {
          return;
        }

        const cityBuild = game.cityBuilds.getByCity(city);

        if (isBuying(cityBuild, Unit)) {
          hurryWithCitizens(city, game);
        }
      })
    )
  ),
];

export default getRules;
