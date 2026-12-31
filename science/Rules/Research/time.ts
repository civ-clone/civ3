import Advance from '@civ-clone/core-science/Advance';
import Complete from '@civ-clone/core-science/Rules/Complete';
import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import PlayerResearch from '@civ-clone/core-science/PlayerResearch';
import Priority from '@civ-clone/core-rule/Priority';
import Started from '@civ-clone/core-science/Rules/Started';
import TurnStart from '@civ-clone/core-player/Rules/TurnStart';
import Withheld from '@civ-clone/core-science/Rules/Withheld';
import Player from '@civ-clone/core-player/Player';
import { researchCostPriority } from '../Player/turn-start';
import { researchTime } from '../../ResearchTime';

/** The fewest and most turns an advance takes. */
export const MINIMUM_TURNS = 4,
  MAXIMUM_TURNS = 50;

/**
 * An advance takes at least 4 turns, whatever is spent on it, and at most 50, as long as anything is. What is left over is
 *  lost, and so is what was spent on a subject dropped for another.
 */
export const getRules = (
  game: Pick<Game, 'extension' | 'playerResearch'>
): (Complete | Started | TurnStart | Withheld)[] => [
  new Started(
    'civ3-science:research/started/time',
    new Effect((research: PlayerResearch, subject: typeof Advance): void => {
      if (
        game
          .extension(researchTime)
          .getByPlayer(research.player())
          .start(subject)
      ) {
        research.progress().set(0);
      }
    })
  ),
  new Complete(
    'civ3-science:research/complete/time',
    new Effect((research: PlayerResearch): void => {
      // Learned some other way, in a village say, the advance being researched is unaffected.
      if (research.researching() !== null) {
        return;
      }

      game.extension(researchTime).getByPlayer(research.player()).stop();
      research.progress().set(0);
    })
  ),
  // Just after the cost is worked out for the turn, and before the turn's beakers come in.
  new TurnStart(
    'civ3-science:player/turn-start/research-time',
    new Priority(researchCostPriority.value() + 1),
    new Effect((player: Player): void => {
      const research = game.playerResearch.getByPlayer(player);

      if (research.researching() === null) {
        return;
      }

      const time = game.extension(researchTime).getByPlayer(player);

      time.pass();

      // Whatever comes in now is enough.
      if (time.turns() >= MAXIMUM_TURNS) {
        research
          .cost()
          .set(
            Math.min(research.cost().value(), research.progress().value() + 1)
          );
      }
    })
  ),
  new Withheld(
    'civ3-science:research/withheld/time',
    new Effect((research: PlayerResearch): boolean => {
      if (
        game.extension(researchTime).getByPlayer(research.player()).turns() >=
        MINIMUM_TURNS
      ) {
        return false;
      }

      // An advance withheld costs what it would have: given back first, so that nothing is lost by waiting.
      research.progress().add(research.cost());

      return true;
    })
  ),
];

export default getRules;
