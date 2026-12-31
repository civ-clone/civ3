import { isRevolt } from '../../../unit/lib/revolt';
import Action from '@civ-clone/core-unit/Action';
import Captured from '@civ-clone/core-city/Rules/Captured';
import City from '@civ-clone/core-city/City';
import Criterion from '@civ-clone/core-rule/Criterion';
import DeclaredWar from '@civ-clone/base-diplomacy/Rules/DeclaredWar';
import Defeated from '@civ-clone/core-unit/Rules/Defeated';
import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import { High } from '@civ-clone/core-rule/Priorities';
import { POINTS } from '../../lib/points';
import Player from '@civ-clone/core-player/Player';
import PlayerDefeated from '@civ-clone/core-player/Rules/Defeated';
import Unit from '@civ-clone/core-unit/Unit';
import isBarbarian from '@civ-clone/base-civilization-barbarian/isBarbarian';
import { isBattle } from '@civ-clone/base-unit-veteran-promotion/lib/veteranPromotionRules';
import isHuman from '../../../difficulty/isHuman';
import { warWeariness } from '../../WarWeariness';

/** What happens in a war, counted. Only a person's people grow weary of one, and never of the barbarians. */
export const getRules = (
  game: Game
): (Captured | DeclaredWar | Defeated | PlayerDefeated)[] => {
  const count = (player: Player, rival: Player, points: number): void => {
    if (
      player !== rival &&
      !isBarbarian(rival) &&
      isHuman(player, game.clients)
    ) {
      game.extension(warWeariness).between(player, rival).add(points);
    }
  };

  return [
    new DeclaredWar(
      'civ3-war-weariness:player/declared-war/rallied',
      new Effect((by: Player, against: Player): void =>
        count(against, by, POINTS.attacked)
      )
    ),
    new Defeated(
      'civ3-war-weariness:unit/defeated/points',
      new High(),
      new Criterion(
        (loser: Unit, winner: Unit | null): boolean => winner instanceof Unit
      ),
      new Effect((loser: Unit, winner: Unit, action?: Action): void => {
        const [losing, winning] = [loser.player(), winner.player()];

        if (!isBattle(loser, winner, action)) {
          count(losing, winning, POINTS.helpless);
        } else if (action!.unit() === winner) {
          count(losing, winning, POINTS.defended);
        } else {
          count(losing, winning, POINTS.attackFailed);
          count(winning, losing, POINTS.defended);
        }
      })
    ),
    new Captured(
      'civ3-war-weariness:city/captured/points',
      new High(),
      new Criterion(
        (city: City, player: Player, loser: Player, cause: unknown): boolean =>
          !isRevolt(cause)
      ),
      new Effect((city: City, player: Player, loser: Player): void =>
        count(
          loser,
          player,
          game.cityGrowth.getByCity(city).size() > 1
            ? POINTS.cityLost
            : POINTS.townLost
        )
      )
    ),
    new PlayerDefeated(
      'civ3-war-weariness:player/defeated/forgotten',
      new Effect((player: Player): void => {
        const wars = game.extension(warWeariness);

        wars.unregister(
          ...wars
            .entries()
            .filter((war) => war.player() === player || war.rival() === player)
        );
      })
    ),
  ];
};

export default getRules;
