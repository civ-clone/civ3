'use strict';
Object.defineProperty(exports, '__esModule', { value: true });
exports.getRules = exports.MAXIMUM_TURNS = exports.MINIMUM_TURNS = void 0;
const Complete_1 = require('@civ-clone/core-science/Rules/Complete');
const Effect_1 = require('@civ-clone/core-rule/Effect');
const Priority_1 = require('@civ-clone/core-rule/Priority');
const Started_1 = require('@civ-clone/core-science/Rules/Started');
const TurnStart_1 = require('@civ-clone/core-player/Rules/TurnStart');
const Withheld_1 = require('@civ-clone/core-science/Rules/Withheld');
const turn_start_1 = require('../Player/turn-start');
const ResearchTime_1 = require('../../ResearchTime');
/** The fewest and most turns an advance takes. */
(exports.MINIMUM_TURNS = 4), (exports.MAXIMUM_TURNS = 50);
/**
 * An advance takes at least 4 turns, whatever is spent on it, and at most 50, as long as anything is. What is left over is
 *  lost, and so is what was spent on a subject dropped for another.
 */
const getRules = (game) => [
  new Started_1.default(
    'civ3-science:research/started/time',
    new Effect_1.default((research, subject) => {
      if (
        game
          .extension(ResearchTime_1.researchTime)
          .getByPlayer(research.player())
          .start(subject)
      ) {
        research.progress().set(0);
      }
    })
  ),
  new Complete_1.default(
    'civ3-science:research/complete/time',
    new Effect_1.default((research) => {
      // Learned some other way, in a village say, the advance being researched is unaffected.
      if (research.researching() !== null) {
        return;
      }
      game
        .extension(ResearchTime_1.researchTime)
        .getByPlayer(research.player())
        .stop();
      research.progress().set(0);
    })
  ),
  // Just after the cost is worked out for the turn, and before the turn's beakers come in.
  new TurnStart_1.default(
    'civ3-science:player/turn-start/research-time',
    new Priority_1.default(turn_start_1.researchCostPriority.value() + 1),
    new Effect_1.default((player) => {
      const research = game.playerResearch.getByPlayer(player);
      if (research.researching() === null) {
        return;
      }
      const time = game
        .extension(ResearchTime_1.researchTime)
        .getByPlayer(player);
      time.pass();
      // Whatever comes in now is enough.
      if (time.turns() >= exports.MAXIMUM_TURNS) {
        research
          .cost()
          .set(
            Math.min(research.cost().value(), research.progress().value() + 1)
          );
      }
    })
  ),
  new Withheld_1.default(
    'civ3-science:research/withheld/time',
    new Effect_1.default((research) => {
      if (
        game
          .extension(ResearchTime_1.researchTime)
          .getByPlayer(research.player())
          .turns() >= exports.MINIMUM_TURNS
      ) {
        return false;
      }
      // An advance withheld costs what it would have: given back first, so that nothing is lost by waiting.
      research.progress().add(research.cost());
      return true;
    })
  ),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=time.js.map
