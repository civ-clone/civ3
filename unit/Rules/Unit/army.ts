import {
  Attack,
  Defence,
  HitPoints,
  Movement,
} from '@civ-clone/core-unit/Yields';
import {
  ArmyGame,
  armyStrength,
  memberHitPoints,
  membersOf,
} from '../../lib/army';
import Action from '@civ-clone/core-unit/Action';
import { ArmyUnit } from '../../Units';
import Criterion from '@civ-clone/core-rule/Criterion';
import Defeated from '@civ-clone/core-unit/Rules/Defeated';
import Destroyed from '@civ-clone/core-unit/Rules/Destroyed';
import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import { Low } from '@civ-clone/core-rule/Priorities';
import Unit from '@civ-clone/core-unit/Unit';
import { Yield as UnitYield } from '@civ-clone/core-unit/Rules/Yield';
import { Victorious } from '../../UnitImprovements';
import Yield from '@civ-clone/core-yield/Yield';
import { armyMembers } from '../../ArmyMembers';
import { isBattle } from '@civ-clone/base-unit-veteran-promotion/lib/veteranPromotionRules';

/** What an army has beyond the moves of its slowest member. */
export const ARMY_MOVES = 1;

type Work = (army: Unit, game: ArmyGame) => number;

/** What an army makes of its members. One without any has what the table gives it, and can neither attack nor defend. */
const worked: [typeof Yield, Work][] = [
  [Attack, (army, game) => armyStrength(army, 'attack', game)],
  [Defence, (army, game) => armyStrength(army, 'defence', game)],
  [
    HitPoints,
    (army, game) =>
      membersOf(army, game).reduce(
        (total, member) => total + memberHitPoints(member),
        0
      ),
  ],
  [
    Movement,
    (army, game) =>
      Math.min(...membersOf(army, game).map(({ entry }) => entry.movement)) +
      ARMY_MOVES,
  ],
];

export const getRules = (game: Game): (Defeated | Destroyed | UnitYield)[] => [
  ...worked.map(
    ([YieldType, work]) =>
      new UnitYield(
        `civ3-unit:unit/yield/army/${YieldType.name}`,
        // After what the table has for one.
        new Low(),
        new Criterion(
          (unit: Unit, unitYield: Yield): boolean =>
            unit instanceof ArmyUnit && unitYield instanceof YieldType
        ),
        new Effect((unit: Unit, unitYield: Yield): void => {
          if (membersOf(unit, game).length > 0) {
            unitYield.set(work(unit, game));
          }
        })
      )
  ),
  new Defeated(
    'civ3-unit:unit/defeated/victorious-army',
    new Criterion(
      (loser: Unit, winner: Unit | null, action?: Action): boolean =>
        winner instanceof ArmyUnit &&
        !winner.destroyed() &&
        isBattle(loser, winner, action) &&
        !game.unitImprovements
          .getByUnit(winner)
          .some((improvement) => improvement instanceof Victorious)
    ),
    new Effect((loser: Unit, winner: Unit): void =>
      game.unitImprovements.register(new Victorious(winner))
    )
  ),
  new Destroyed(
    'civ3-unit:unit/destroyed/army-members',
    new Criterion((unit: Unit): boolean => unit instanceof ArmyUnit),
    new Effect((unit: Unit): void => {
      const armies = game.extension(armyMembers),
        members = armies.getByArmy(unit);

      if (members !== null) {
        armies.unregister(members);
      }
    })
  ),
];

export default getRules;
