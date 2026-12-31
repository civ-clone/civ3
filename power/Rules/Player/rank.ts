import {
  citizensTerm,
  treasuryTerm,
  unitCostTerm,
} from '@civ-clone/base-power/lib/rank';
import {
  CityGrowthRegistry,
  instance as cityGrowthRegistryInstance,
} from '@civ-clone/core-city-growth/CityGrowthRegistry';
import {
  CityRegistry,
  instance as cityRegistryInstance,
} from '@civ-clone/core-city/CityRegistry';
import {
  PlayerResearchRegistry,
  instance as playerResearchRegistryInstance,
} from '@civ-clone/core-science/PlayerResearchRegistry';
import {
  PlayerTreasuryRegistry,
  instance as playerTreasuryRegistryInstance,
} from '@civ-clone/core-treasury/PlayerTreasuryRegistry';
import {
  RuleRegistry,
  instance as ruleRegistryInstance,
} from '@civ-clone/core-rule/RuleRegistry';
import {
  UnitRegistry,
  instance as unitRegistryInstance,
} from '@civ-clone/core-unit/UnitRegistry';
import Effect from '@civ-clone/core-rule/Effect';
import Player from '@civ-clone/core-player/Player';
import PlayerResearch from '@civ-clone/core-science/PlayerResearch';
import advanceCount from '@civ-clone/core-science/advanceCount';
import Gold from '@civ-clone/base-city-yield-gold/Gold';
import Rank from '@civ-clone/core-power/Rules/Rank';

export const getRules: (
  cityRegistry?: CityRegistry,
  cityGrowthRegistry?: CityGrowthRegistry,
  playerResearchRegistry?: PlayerResearchRegistry,
  playerTreasuryRegistry?: PlayerTreasuryRegistry,
  unitRegistry?: UnitRegistry,
  ruleRegistry?: RuleRegistry
) => Rank[] = (
  cityRegistry: CityRegistry = cityRegistryInstance,
  cityGrowthRegistry: CityGrowthRegistry = cityGrowthRegistryInstance,
  playerResearchRegistry: PlayerResearchRegistry = playerResearchRegistryInstance,
  playerTreasuryRegistry: PlayerTreasuryRegistry = playerTreasuryRegistryInstance,
  unitRegistry: UnitRegistry = unitRegistryInstance,
  ruleRegistry: RuleRegistry = ruleRegistryInstance
): Rank[] => [
  new Rank(
    'civ3-power:player/rank/gold',
    new Effect(treasuryTerm(Gold, 32, playerTreasuryRegistry))
  ),
  new Rank(
    'civ3-power:player/rank/citizens',
    new Effect(citizensTerm(8, cityRegistry, cityGrowthRegistry))
  ),
  new Rank(
    'civ3-power:player/rank/advances',
    new Effect((player: Player): number => {
      // A player with no research (yet) scores 0; only that lookup is caught, so a failing `AdvanceCount` rule throws.
      let playerResearch: PlayerResearch;

      try {
        playerResearch = playerResearchRegistry.getByPlayer(player);
      } catch (e) {
        return 0;
      }

      return advanceCount(playerResearch, ruleRegistry) + 1;
    })
  ),
  new Rank(
    'civ3-power:player/rank/units',
    new Effect(unitCostTerm(10, unitRegistry, ruleRegistry))
  ),
];

export default getRules;
