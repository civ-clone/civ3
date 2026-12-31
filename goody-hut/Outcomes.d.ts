import { PlayerWorldRegistry } from '@civ-clone/core-player-world/PlayerWorldRegistry';
import { RuleRegistry } from '@civ-clone/core-rule/RuleRegistry';
import Action from '@civ-clone/core-goody-hut/Action';
import { City as BaseCity } from '@civ-clone/base-goody-hut-city/City';
import { CityRegistry } from '@civ-clone/core-city/CityRegistry';
import GoodyHut from '@civ-clone/core-goody-hut/GoodyHut';
import Unit from '@civ-clone/core-unit/Unit';
export { Advance } from '@civ-clone/base-goody-hut-advance/Advance';
export { Barbarians } from '@civ-clone/base-goody-hut-barbarians/Barbarians';
export { Gold } from '@civ-clone/base-goody-hut-gold/Gold';
export { Nomads } from '@civ-clone/base-goody-hut-nomads/Nomads';
export { Unit } from '@civ-clone/base-goody-hut-unit/Unit';
/** Nobody has lived there for a long time. */
export declare class AbandonedVillage extends Action {}
/** The villagers settle as one of the player's cities, by their game's rules. */
export declare class City extends BaseCity {
  static readonly transient: string[];
  private _ruleRegistry;
  constructor(
    goodyHut: GoodyHut,
    unit: Unit,
    cityRegistry: CityRegistry,
    ruleRegistry?: RuleRegistry
  );
  perform(ruleRegistry?: RuleRegistry): void;
}
/** The villagers show the player the land around. */
export declare class RegionMap extends Action {
  static readonly transient: string[];
  private _playerWorldRegistry;
  constructor(
    goodyHut: GoodyHut,
    unit: Unit,
    playerWorldRegistry?: PlayerWorldRegistry
  );
  perform(): void;
}
