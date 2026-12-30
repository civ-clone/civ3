import {
  PlayerGovernmentRegistry,
  instance as playerGovernmentRegistryInstance,
} from '@civ-clone/core-government/PlayerGovernmentRegistry';
import {
  PlayerResearchRegistry,
  instance as playerResearchRegistryInstance,
} from '@civ-clone/core-science/PlayerResearchRegistry';
import {
  RuleRegistry,
  instance as ruleRegistryInstance,
} from '@civ-clone/core-rule/RuleRegistry';
import {
  Turn,
  instance as turnInstance,
} from '@civ-clone/core-turn-based-game/Turn';
import { ADD_RESEARCH_RULE } from '../../RuleIds';
import { Anarchy } from '../../../government/Governments';
import City from '@civ-clone/core-city/City';
import Criterion from '@civ-clone/core-rule/Criterion';
import Effect from '@civ-clone/core-rule/Effect';
import ProcessYield from '@civ-clone/core-city/Rules/ProcessYield';
import { Research } from '../../Yields';
import Yield from '@civ-clone/core-yield/Yield';
import governedBy from '@civ-clone/base-government-change/lib/governedBy';
import inCivilDisorder from '@civ-clone/base-city-happiness/lib/civilDisorder';
import withinPace from '../../lib/pace';

/** Whether a city's research adds to its player's at all: not in civil disorder, nor under Anarchy. */
export const addsResearch = (
  city: City,
  cityYields: Yield[],
  ruleRegistry: RuleRegistry = ruleRegistryInstance,
  playerGovernmentRegistry: PlayerGovernmentRegistry = playerGovernmentRegistryInstance
): boolean =>
  !inCivilDisorder(city, cityYields, ruleRegistry) &&
  !governedBy(city.player(), [Anarchy], playerGovernmentRegistry);

export const getRules = (
  playerResearchRegistry: PlayerResearchRegistry = playerResearchRegistryInstance,
  ruleRegistry: RuleRegistry = ruleRegistryInstance,
  playerGovernmentRegistry: PlayerGovernmentRegistry = playerGovernmentRegistryInstance,
  turn: Turn = turnInstance
): ProcessYield[] => [
  new ProcessYield(
    ADD_RESEARCH_RULE,
    new Criterion((cityYield: Yield): boolean => cityYield instanceof Research),
    new Criterion((cityYield: Yield, city: City, yields: Yield[]): boolean =>
      addsResearch(city, yields, ruleRegistry, playerGovernmentRegistry)
    ),
    new Effect((cityYield: Yield, city: City): void => {
      const playerResearch = playerResearchRegistry.getByPlayer(city.player());

      playerResearch.add(
        new Research(
          withinPace(playerResearch, cityYield.value(), turn.value()),
          city.name()
        )
      );
    })
  ),
];

export default getRules;
