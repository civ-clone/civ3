import { Privateer, Workers } from '../../Units';
import Action from '@civ-clone/core-unit/Action';
import Criterion from '@civ-clone/core-rule/Criterion';
import Defeated from '@civ-clone/core-unit/Rules/Defeated';
import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import { Naval } from '../../Types';
import Unit from '@civ-clone/core-unit/Unit';
import isBarbarian from '@civ-clone/base-civilization-barbarian/isBarbarian';
import { isBattle } from '@civ-clone/base-unit-veteran-promotion/lib/veteranPromotionRules';
import { nationOf, setNation } from '../../lib/nationOf';
import hasAbility from '../../lib/abilities';

/** How often one that enslaves takes who it beat: ours, as no source gives the chance as more than "a third". */
export const ENSLAVES = 1 / 3;

/** One that enslaves sometimes makes Workers of the land units it beats, and Privateers of the ships. */
export const getRules = (game: Game): Defeated[] => [
  new Defeated(
    'civ3-unit:unit/defeated/enslave',
    new Criterion(
      (loser: Unit, winner: Unit | null, action?: Action): boolean =>
        winner instanceof Unit &&
        !winner.destroyed() &&
        hasAbility(winner, 'enslaves', game) &&
        winner instanceof Naval === loser instanceof Naval &&
        !isBarbarian(loser.player()) &&
        isBattle(loser, winner, action)
    ),
    new Effect((loser: Unit, winner: Unit): void => {
      if (game.rng() >= ENSLAVES) {
        return;
      }

      const UnitType = winner instanceof Naval ? Privateer : Workers,
        unit = new UnitType(null, winner.player(), winner.tile(), game.rules);

      unit.moves().set(0);
      setNation(unit, nationOf(loser, game), game);
      game.engine.emit('unit:enslaved', winner, unit, loser);
    })
  ),
];

export default getRules;
