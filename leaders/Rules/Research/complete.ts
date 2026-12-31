import Advance from '@civ-clone/core-science/Advance';
import City from '@civ-clone/core-city/City';
import Complete from '@civ-clone/core-science/Rules/Complete';
import Criterion from '@civ-clone/core-rule/Criterion';
import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import { Low } from '@civ-clone/core-rule/Priorities';
import Player from '@civ-clone/core-player/Player';
import PlayerResearch from '@civ-clone/core-science/PlayerResearch';
import { ScientificLeader } from '../../../unit/Units';
import { capitalOf } from '../../../culture/lib/flips';
import isBarbarian from '@civ-clone/base-civilization-barbarian/isBarbarian';
import { scientificLeaderChance } from '../../lib/chances';

/** The first in the world to learn an advance sometimes has a scientific leader for it, in their capital. */
export const getRules = (game: Game): Complete[] => {
  const homeOf = (player: Player): City | null =>
    capitalOf(player, game) ??
    game.cities.getByPlayer(player).find((city) => !city.destroyed()) ??
    null;

  return [
    new Complete(
      'civ3-leaders:research/complete/scientific-leader',
      new Low(),
      new Criterion(
        (research: PlayerResearch, advance: Advance): boolean =>
          !isBarbarian(research.player()) &&
          homeOf(research.player()) !== null &&
          !game.playerResearch.some(
            (other) =>
              other !== research &&
              other.completed(advance.sourceClass<typeof Advance>())
          )
      ),
      new Effect((research: PlayerResearch): void => {
        const player = research.player();

        if (game.rng() >= scientificLeaderChance(player)) {
          return;
        }

        const leader = new ScientificLeader(
          null,
          player,
          homeOf(player)!.tile(),
          game.rules
        );

        game.engine.emit('unit:leader', leader, null);
      })
    ),
  ];
};

export default getRules;
