import {
  CityBuildRegistry,
  instance as cityBuildRegistryInstance,
} from '@civ-clone/core-city-build/CityBuildRegistry';
import {
  CityRegistry,
  instance as cityRegistryInstance,
} from '@civ-clone/core-city/CityRegistry';
import {
  InteractionRegistry,
  instance as interactionRegistryInstance,
} from '@civ-clone/core-diplomacy/InteractionRegistry';
import {
  RuleRegistry,
  instance as ruleRegistryInstance,
} from '@civ-clone/core-rule/RuleRegistry';
import {
  UnitRegistry,
  instance as unitRegistryInstance,
} from '@civ-clone/core-unit/UnitRegistry';
import {
  WorkedTileRegistry,
  instance as workedTileRegistryInstance,
} from '@civ-clone/core-city/WorkedTileRegistry';
import City from '@civ-clone/core-city/City';
import Effect from '@civ-clone/core-rule/Effect';
import { isInTheWay } from '../../lib/inTheWay';
import Player from '@civ-clone/core-player/Player';
import Priority from '@civ-clone/core-rule/Priority';
import TileReassigned from '@civ-clone/core-city/Rules/TileReassigned';
import TurnStart from '@civ-clone/core-player/Rules/TurnStart';
import Unit from '@civ-clone/core-unit/Unit';
import WorkedTile from '@civ-clone/core-city/WorkedTile';
import { autoBuildAtTurnStart } from '@civ-clone/base-city-auto-build/lib/autoBuildRules';
import { autoBuildable } from '../../lib/autoBuild';

export const getRules = (
  cityRegistry: CityRegistry = cityRegistryInstance,
  unitRegistry: UnitRegistry = unitRegistryInstance,
  workedTileRegistry: WorkedTileRegistry = workedTileRegistryInstance,
  ruleRegistry: RuleRegistry = ruleRegistryInstance,
  cityBuildRegistry: CityBuildRegistry = cityBuildRegistryInstance,
  interactionRegistry: InteractionRegistry = interactionRegistryInstance
): TurnStart[] => [
  new TurnStart(
    'civ3-city:player/turn-start/release-occupied-worked-tiles',
    // Before the `City` yields are processed (`civ3-player:player/turn-start/process-city-yields` is `High`).
    new Priority(0), // X High
    new Effect((player: Player): void =>
      cityRegistry.getByPlayer(player).forEach((city: City): void =>
        workedTileRegistry
          .getByCity(city)
          .filter(
            (workedTile: WorkedTile): boolean =>
              workedTile.tile() !== city.tile() &&
              unitRegistry
                .getByTile(workedTile.tile())
                .some((unit: Unit): boolean =>
                  // One found since, or whose player has gone to war, is in the way from now on.
                  isInTheWay(unit, player, interactionRegistry, ruleRegistry)
                )
          )
          .forEach((workedTile: WorkedTile): void => {
            workedTileRegistry.unregister(workedTile);

            ruleRegistry.process(TileReassigned, city, workedTile.tile());
          })
      )
    )
  ),
  // `civ3-city:player/turn-start/auto-build`: a city on Auto that had nothing it would choose, such as one whose player
  //  knew nothing that unlocks an improvement, tries again each turn, once production has finished what it could
  //.
  autoBuildAtTurnStart(
    { cityBuildRegistry, cityRegistry, ruleRegistry },
    { include: autoBuildable, prefix: 'civ3-city' }
  ),
];

export default getRules;
