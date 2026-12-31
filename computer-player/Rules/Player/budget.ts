// How a computer player lives within its means. The shared computer players count what a unit costs its city in shields,
//  which is nothing here, so to them units are free. Ours, as how the original's decide isn't known.
import { isFighterType, overBudget, spareUnits } from '../../lib/budget';
import BuildWeight from '@civ-clone/base-leader-personality/Rules/Player/BuildWeight';
import Criterion from '@civ-clone/core-rule/Criterion';
import { Disband } from '../../../unit/Actions';
import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import { Low } from '@civ-clone/core-rule/Priorities';
import Player from '@civ-clone/core-player/Player';
import TurnStart from '@civ-clone/core-player/Rules/TurnStart';
import isBarbarian from '@civ-clone/base-civilization-barbarian/isBarbarian';
import isHuman from '../../../difficulty/isHuman';
import { order } from '../../lib/orders';

/** The most units one lets go in a turn. */
export const LET_GO = 2;

export const getRules = (game: Game): (BuildWeight | TurnStart)[] => [
  // A city that lacks a defender still makes one: that is asked before what the leader favours is.
  new BuildWeight(
    'civ3-computer-player:player/build-weight/within-budget',
    new Criterion((player: Player, item: object): boolean =>
      isFighterType(item)
    ),
    new Criterion((player: Player): boolean => overBudget(player, game) > 0),
    new Effect((): number => 0)
  ),

  // Each goes towards what the city it's in is making.
  new TurnStart(
    'civ3-computer-player:player/turn-start/let-units-go',
    new Low(),
    new Criterion(
      (player: Player): boolean =>
        !isBarbarian(player) && !isHuman(player, game.clients)
    ),
    new Effect((player: Player): void => {
      for (let gone = 0; gone < LET_GO; gone++) {
        // Who can be spared changes as each goes. One with no moves left can't be told to.
        if (
          overBudget(player, game) <= 0 ||
          !spareUnits(player, game).some((spare) =>
            order(spare, spare.tile(), Disband)
          )
        ) {
          return;
        }
      }
    })
  ),
];

export default getRules;
