import {
  PlayerWorldRegistry,
  instance as playerWorldRegistryInstance,
} from '@civ-clone/core-player-world/PlayerWorldRegistry';
import {
  RuleRegistry,
  instance as ruleRegistryInstance,
} from '@civ-clone/core-rule/RuleRegistry';
import Action from '@civ-clone/core-goody-hut/Action';
import { City as BaseCity } from '@civ-clone/base-goody-hut-city/City';
import { CityRegistry } from '@civ-clone/core-city/CityRegistry';
import GoodyHut from '@civ-clone/core-goody-hut/GoodyHut';
import { MAP_RADIUS } from './villageTable';
import Unit from '@civ-clone/core-unit/Unit';

export { Advance } from '@civ-clone/base-goody-hut-advance/Advance';
export { Barbarians } from '@civ-clone/base-goody-hut-barbarians/Barbarians';
export { Gold } from '@civ-clone/base-goody-hut-gold/Gold';
export { Nomads } from '@civ-clone/base-goody-hut-nomads/Nomads';
export { Unit } from '@civ-clone/base-goody-hut-unit/Unit';

/** Nobody has lived there for a long time. */
export class AbandonedVillage extends Action {}

/** The villagers settle as one of the player's cities, by their game's rules. */
export class City extends BaseCity {
  static readonly transient = ['_ruleRegistry'];
  private _ruleRegistry: RuleRegistry;

  constructor(
    goodyHut: GoodyHut,
    unit: Unit,
    cityRegistry: CityRegistry,
    ruleRegistry: RuleRegistry = ruleRegistryInstance
  ) {
    super(goodyHut, unit, cityRegistry);

    this._ruleRegistry = ruleRegistry;
  }

  perform(ruleRegistry: RuleRegistry = this._ruleRegistry): void {
    super.perform(ruleRegistry);
  }
}

/** The villagers show the player the land around. */
export class RegionMap extends Action {
  static readonly transient = ['_playerWorldRegistry'];
  private _playerWorldRegistry: PlayerWorldRegistry;

  constructor(
    goodyHut: GoodyHut,
    unit: Unit,
    playerWorldRegistry: PlayerWorldRegistry = playerWorldRegistryInstance
  ) {
    super(goodyHut, unit);

    this._playerWorldRegistry = playerWorldRegistry;
  }

  perform(): void {
    const playerWorld = this._playerWorldRegistry.getByPlayer(
      this.unit().player()
    );

    playerWorld.register(
      ...this.goodyHut()
        .tile()
        .getSurroundingArea(MAP_RADIUS)
        .entries()
        .filter((tile) => !playerWorld.includes(tile))
    );
  }
}
