import {
  Attack,
  Defence,
  Firepower,
  HitPoints,
} from '@civ-clone/core-unit/Yields';
import { Conscript, Elite, Veteran } from '../../UnitImprovements';
import { ArmyUnit } from '../../Units';
import {
  CONSCRIPT,
  REGULAR,
  promotionChances,
  rankHitPoints,
  rankOf,
} from '../../lib/rank';
import { BattlesGame, wins } from '../../lib/battles';
import Action from '@civ-clone/core-unit/Action';
import CombatResolver, {
  CombatResult,
} from '@civ-clone/core-unit/Rules/CombatResolver';
import Criterion from '@civ-clone/core-rule/Criterion';
import Defeated from '@civ-clone/core-unit/Rules/Defeated';
import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import High from '@civ-clone/core-rule/Priorities/High';
import { RetreatResult } from '@civ-clone/base-unit-action-attack/Attack';
import Unit from '@civ-clone/core-unit/Unit';
import { freeShot } from '../../../bombard/lib/freeShots';
import { refuge, retreatChance } from '../../lib/retreat';
import { Yield as UnitYield } from '@civ-clone/core-unit/Rules/Yield';
import Yield from '@civ-clone/core-yield/Yield';
import fight from '../../lib/rounds';
import { grantPromotion } from '@civ-clone/core-unit-promotion/promotions';
import hasCivilizationTrait from '../../../civilization/lib/hasCivilizationTrait';
import isBarbarian from '@civ-clone/base-civilization-barbarian/isBarbarian';
import { isBattle } from '@civ-clone/base-unit-veteran-promotion/lib/veteranPromotionRules';
import { unitEntry } from '../../unitTable';

/** How likely `winner` is to be promoted for beating `loser`. */
export const promotionChance = (
  winner: Unit,
  loser: Unit,
  game: Pick<Game, 'unitImprovements'>
): number =>
  promotionChances[rankOf(winner, game)] *
  (isBarbarian(loser.player()) ? 1 / 2 : 1) *
  (hasCivilizationTrait(winner.player(), 'militaristic') ? 2 : 1);

/** Battles fought a round at a time, the hit points each rank has, and the ranks winning earns. */
export const getRules = (
  game: Game
): (CombatResolver | Defeated | UnitYield)[] => [
  new UnitYield(
    'civ3-unit:unit/yield/hit-points',
    new Criterion(
      (unit: Unit, unitYield: Yield): boolean => unitYield instanceof HitPoints
    ),
    new Effect((unit: Unit, unitYield: Yield): void =>
      unitYield.set(
        rankHitPoints[rankOf(unit, game)] +
          (unitEntry(unit)?.extraHitPoints ?? 0)
      )
    )
  ),

  // A lost round costs a hit point, whoever wins it. `fight` doesn't ask, but whoever weighs an attack beforehand does:
  //  without it the computer players take every one for hopeless.
  new UnitYield(
    'civ3-unit:unit/yield/firepower',
    new Criterion(
      (unit: Unit, unitYield: Yield): boolean => unitYield instanceof Firepower
    ),
    new Effect((unit: Unit, unitYield: Yield): void => unitYield.set(1))
  ),

  new CombatResolver(
    'civ3-unit:unit/combat-resolver/rounds',
    new Effect(
      // The moves an attacker has left make no difference to how it fights.
      (
        attacker: Unit,
        defender: Unit,
        attack: Attack,
        defence: Defence,
        power: number,
        random: () => number
      ): RetreatResult => {
        const shot = freeShot(attacker, defender, game),
          haven = refuge(defender, attacker.tile(), game),
          { attackerWon, attackerDamage, defenderDamage, gotAway } = fight(
            {
              strength: attack.value(),
              hitPoints: attacker.hitPoints()[0] - shot,
            },
            {
              strength: defence.value(),
              hitPoints: defender.hitPoints()[0],
            },
            random,
            {
              attacker: retreatChance(attacker, defender, game),
              defender:
                haven === null ? 0 : retreatChance(defender, attacker, game),
            }
          );

        return {
          winner: attackerWon ? attacker : defender,
          loser: attackerWon ? defender : attacker,
          attackerDamage: attackerDamage + shot,
          defenderDamage,
          ...(gotAway
            ? { retreat: attackerWon ? haven! : attacker.tile() }
            : {}),
        };
      }
    )
  ),

  new Defeated(
    'civ3-unit:unit/defeated/promotion',
    // Before anything else is made of the win.
    new High(),
    new Criterion(
      (loser: Unit, winner: Unit | null, action?: Action): boolean =>
        winner instanceof Unit &&
        !winner.destroyed() &&
        // An army has its members' ranks, and none of its own.
        !(winner instanceof ArmyUnit) &&
        isBattle(loser, winner, action)
    ),
    new Effect((loser: Unit, winner: Unit): void => {
      const rank = rankOf(winner, game),
        chance = promotionChance(winner, loser, game);

      wins.add(winner, game);

      // A second win in one turn is sure to bring it, for one that can be promoted at all.
      if (chance === 0 || (wins.of(winner, game) < 2 && game.rng() >= chance)) {
        return;
      }

      // The next is as hard to earn as this was.
      wins.forget(winner, game);

      // Up from a conscript is only to lose what made it one.
      if (rank === CONSCRIPT) {
        game.unitImprovements.unregister(
          ...game.unitImprovements
            .getByUnit(winner)
            .filter((improvement) => improvement instanceof Conscript)
        );

        return;
      }

      grantPromotion(winner, rank === REGULAR ? Veteran : Elite, 'battle', {
        ruleRegistry: game.rules,
        unitImprovementRegistry: game.unitImprovements,
      });
    })
  ),
];

export default getRules;
