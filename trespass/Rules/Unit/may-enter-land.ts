import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import MayEnterLand from '@civ-clone/base-diplomacy/Rules/MayEnterLand';
import Tile from '@civ-clone/core-world/Tile';
import Unit from '@civ-clone/core-unit/Unit';
import { holderOf } from '@civ-clone/core-territory/TileOwner';
import isHuman from '../../../difficulty/isHuman';
import { isArmed } from '../../lib/trespassers';

/**
 * Anybody may walk over a border, and breaks no peace by it. Whoever's land it is can tell them to leave. A computer
 *  player only sends over those who don't fight: its armies would take every short cut, and be ordered out each turn.
 */
export const getRules = (
  game: Pick<Game, 'clients' | 'transports'>
): MayEnterLand[] => [
  new MayEnterLand(
    'civ3-trespass:unit/may-enter-land/at-peace',
    new Effect(
      (unit: Unit, tile: Tile): boolean =>
        holderOf(tile) !== null &&
        (isHuman(unit.player(), game.clients) || !isArmed(unit, game))
    )
  ),
];

export default getRules;
