import { Build, IBuildCriterion } from '@civ-clone/core-city-build/Rules/Build';
import { Horseman, Warrior } from '../../../unit/Units';
import City from '@civ-clone/core-city/City';
import Criterion from '@civ-clone/core-rule/Criterion';
import Effect from '@civ-clone/core-rule/Effect';
import { HorsebackRiding } from '../../../science/Advances';
import { IConstructor } from '@civ-clone/core-registry/Registry';
import { PlayerResearchRegistry } from '@civ-clone/core-science/PlayerResearchRegistry';
import { RAIDERS_ONLY_RULE } from '../../RuleIds';
import Unit from '@civ-clone/core-unit/Unit';
import anyoneHas from '../../lib/anyoneHas';
import isBarbarian from '@civ-clone/base-civilization-barbarian/isBarbarian';

/** The one unit a barbarian city builds. */
export const barbarianUnit = (
  playerResearchRegistry: PlayerResearchRegistry
): typeof Unit =>
  anyoneHas(playerResearchRegistry, HorsebackRiding) ? Horseman : Warrior;

/** What a barbarian city may build: `barbarianUnit`, and nothing else. */
export const getRules = (
  playerResearchRegistry: PlayerResearchRegistry
): Build[] => [
  new Build(
    RAIDERS_ONLY_RULE,
    new Criterion((city: City): boolean => isBarbarian(city.player())),
    new Effect(
      (city: City, Item: IConstructor): IBuildCriterion =>
        new Criterion(
          (): boolean =>
            Item ===
            (barbarianUnit(playerResearchRegistry) as unknown as IConstructor)
        )
    )
  ),
];

export default getRules;
