'use strict';
Object.defineProperty(exports, '__esModule', { value: true });
exports.getRules = exports.addsResearch = void 0;
const PlayerGovernmentRegistry_1 = require('@civ-clone/core-government/PlayerGovernmentRegistry');
const PlayerResearchRegistry_1 = require('@civ-clone/core-science/PlayerResearchRegistry');
const RuleRegistry_1 = require('@civ-clone/core-rule/RuleRegistry');
const Turn_1 = require('@civ-clone/core-turn-based-game/Turn');
const RuleIds_1 = require('../../RuleIds');
const Governments_1 = require('../../../government/Governments');
const Criterion_1 = require('@civ-clone/core-rule/Criterion');
const Effect_1 = require('@civ-clone/core-rule/Effect');
const ProcessYield_1 = require('@civ-clone/core-city/Rules/ProcessYield');
const Yields_1 = require('../../Yields');
const governedBy_1 = require('@civ-clone/base-government-change/lib/governedBy');
const civilDisorder_1 = require('@civ-clone/base-city-happiness/lib/civilDisorder');
const pace_1 = require('../../lib/pace');
/** Whether a city's research adds to its player's at all: not in civil disorder, nor under Anarchy. */
const addsResearch = (
  city,
  cityYields,
  ruleRegistry = RuleRegistry_1.instance,
  playerGovernmentRegistry = PlayerGovernmentRegistry_1.instance
) =>
  !(0, civilDisorder_1.default)(city, cityYields, ruleRegistry) &&
  !(0, governedBy_1.default)(
    city.player(),
    [Governments_1.Anarchy],
    playerGovernmentRegistry
  );
exports.addsResearch = addsResearch;
const getRules = (
  playerResearchRegistry = PlayerResearchRegistry_1.instance,
  ruleRegistry = RuleRegistry_1.instance,
  playerGovernmentRegistry = PlayerGovernmentRegistry_1.instance,
  turn = Turn_1.instance
) => [
  new ProcessYield_1.default(
    RuleIds_1.ADD_RESEARCH_RULE,
    new Criterion_1.default(
      (cityYield) => cityYield instanceof Yields_1.Research
    ),
    new Criterion_1.default((cityYield, city, yields) =>
      (0, exports.addsResearch)(
        city,
        yields,
        ruleRegistry,
        playerGovernmentRegistry
      )
    ),
    new Effect_1.default((cityYield, city) => {
      const playerResearch = playerResearchRegistry.getByPlayer(city.player());
      playerResearch.add(
        new Yields_1.Research(
          (0, pace_1.default)(playerResearch, cityYield.value(), turn.value()),
          city.name()
        )
      );
    })
  ),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=process-yield.js.map
