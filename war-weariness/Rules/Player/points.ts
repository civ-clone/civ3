import { isRevolt } from '@civ-clone/base-territory/Revolt';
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
import Colony from '../../../colonies/Colony';
import Pillaged from '@civ-clone/core-tile-improvement/Rules/Pillaged';
import Struck from '../../../bombard/Rules/Struck';
import Structure from '../../../structures/Structure';
import { Target } from '../../../bombard/lib/targets';
import Taken from '../../../unit/Rules/Unit/Taken';
import Tile from '@civ-clone/core-world/Tile';
import TileImprovement from '@civ-clone/core-tile-improvement/TileImprovement';
import { holderOf } from '@civ-clone/core-territory/TileOwner';
import isEnemy from '../../../bombard/lib/enemies';
import { hidesNationality } from '../../../unit/lib/nationality';
import { wasShotAt } from '../../../bombard/lib/strike';
import { warWeariness } from '../../WarWeariness';

/** What happens in a war, counted. Only a person's people grow weary of one, and never of the barbarians. */
export const getRules = (
  game: Game
): (
  | Captured
  | DeclaredWar
  | Defeated
  | Pillaged
  | PlayerDefeated
  | Struck
  | Taken
)[] => {
  const count = (player: Player, rival: Player, points: number): void => {
    if (
      player !== rival &&
      !isBarbarian(rival) &&
      isHuman(player, game.clients)
    ) {
      game.extension(warWeariness).between(player, rival).add(points);
    }
  };

  /** Whose `improvement` is, where it stood. */
  const ownerOf = (tile: Tile, improvement: TileImprovement): Player | null =>
    improvement instanceof Structure || improvement instanceof Colony
      ? improvement.player()
      : holderOf(tile);

  return [
    // By somebody standing there: what is shot from afar is counted below.
    new Pillaged(
      'civ3-war-weariness:tile-improvement/pillaged/points',
      new High(),
      new Criterion(
        (tile: Tile, improvement: TileImprovement): boolean =>
          !wasShotAt(improvement)
      ),
      new Effect((tile: Tile, improvement: TileImprovement): void => {
        const owner = ownerOf(tile, improvement),
          by = game.units
            .getByTile(tile)
            .find(
              (unit) =>
                !unit.destroyed() &&
                owner !== null &&
                isEnemy(unit.player(), owner, game)
            );

        if (owner !== null && by !== undefined) {
          count(owner, by.player(), POINTS.helpless);
        }
      })
    ),
    new Struck(
      'civ3-war-weariness:unit/struck/points',
      new Effect((by: Unit, struck: Target[]): void =>
        // Each unit once, however many shots hit it.
        [
          ...new Map(
            struck.map((target): [unknown, Target] => [
              target.kind === 'unit' ? target.unit : target,
              target,
            ])
          ).values(),
        ].forEach((target) => {
          if (target.kind === 'improvement') {
            const owner = ownerOf(
              target.improvement.tile(),
              target.improvement
            );

            if (owner !== null) {
              count(owner, by.player(), POINTS.helpless);
            }
          }

          if (
            target.kind === 'unit' &&
            !target.unit.destroyed() &&
            target.unit.hitPoints()[0] === 1
          ) {
            count(target.unit.player(), by.player(), POINTS.helpless);
          }
        })
      )
    ),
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
        (loser: Unit, winner: Unit | null): boolean =>
          winner instanceof Unit &&
          !hidesNationality(loser) &&
          !hidesNationality(winner)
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
    new Taken(
      'civ3-war-weariness:unit/taken/points',
      new Effect((unit: Unit, by: Unit): void =>
        count(unit.player(), by.player(), POINTS.helpless)
      )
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
