import Bombard from '../../../bombard/Bombard';
import Tile from '@civ-clone/core-world/Tile';
import stepsBetween from '../../../unit/lib/steps';
import { ArmyUnit, MilitaryLeader } from '../../../unit/Units';
import StrategyNote, {
  generateKey,
} from '@civ-clone/core-strategy/StrategyNote';
import Action from '@civ-clone/core-unit/Action';
import Criterion from '@civ-clone/core-rule/Criterion';
import Defeated from '@civ-clone/core-unit/Rules/Defeated';
import Destroyed from '@civ-clone/core-unit/Rules/Destroyed';
import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import { Land } from '../../../unit/Types';
import Unit from '@civ-clone/core-unit/Unit';
import isBarbarian from '@civ-clone/base-civilization-barbarian/isBarbarian';
import { isBattle } from '@civ-clone/base-unit-veteran-promotion/lib/veteranPromotionRules';
import { militaryLeaderChance } from '../../lib/chances';

/** The note, saved with the game, that a unit has made a leader: it never makes another. */
const madeOne = (unit: Unit): string => generateKey('civ3-leaders:made', unit);

/**
 * An elite land unit's win over another civilization's sometimes makes a military leader, while its player has no other.
 *  Whether it is elite is asked before the win promotes it.
 */
export const getRules = (game: Game): (Defeated | Destroyed)[] => {
  // Where a leader `winner` made comes forward: beside it, or, for one that fights from a ship, in the nearest city.
  const placeFor = (winner: Unit): Tile | null =>
    winner.tile().isLand()
      ? winner.tile()
      : game.cities
          .getByPlayer(winner.player())
          .filter((city) => !city.destroyed())
          .map((city) => city.tile())
          .sort(
            (a, b) =>
              stepsBetween(a, winner.tile()) - stepsBetween(b, winner.tile())
          )[0] ?? null;

  return [
    new Defeated(
      'civ3-leaders:unit/defeated/military-leader',
      new Criterion(
        (loser: Unit, winner: Unit | null, action?: Action): boolean =>
          winner instanceof Land &&
          !(winner instanceof ArmyUnit) &&
          !winner.destroyed() &&
          !isBarbarian(winner.player()) &&
          !isBarbarian(loser.player()) &&
          // One that fires from afar has fought nobody.
          !(action instanceof Bombard) &&
          isBattle(loser, winner, action)
      ),
      new Criterion(
        (loser: Unit, winner: Unit, action: Action): boolean =>
          militaryLeaderChance(winner, action.unit() === winner, game) > 0 &&
          game.strategyNotes.getByKey(madeOne(winner)) === undefined &&
          !game.units
            .getByPlayer(winner.player())
            .some((unit: Unit): boolean => unit instanceof MilitaryLeader)
      ),
      new Effect((loser: Unit, winner: Unit, action: Action): void => {
        if (
          game.rng() >=
          militaryLeaderChance(winner, action.unit() === winner, game)
        ) {
          return;
        }

        const tile = placeFor(winner);

        if (tile === null) {
          return;
        }

        game.strategyNotes.register(new StrategyNote(madeOne(winner), true));

        const leader = new MilitaryLeader(
          null,
          winner.player(),
          tile,
          game.rules
        );

        game.engine.emit('unit:leader', leader, winner);
      })
    ),
    new Destroyed(
      'civ3-leaders:unit/destroyed/forget',
      new Effect((unit: Unit): void => {
        const note = game.strategyNotes.getByKey(madeOne(unit));

        if (note) {
          game.strategyNotes.unregister(note);
        }
      })
    ),
  ];
};

export default getRules;
