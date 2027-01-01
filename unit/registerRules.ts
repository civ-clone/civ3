import ArmyMembers from './ArmyMembers';
import action, { pillageOrder, pillageable } from './Rules/Unit/action';
import army from './Rules/Unit/army';
import attacks from './Rules/Unit/attacks';
import wheels from './Rules/Unit/wheels';
import activate from './Rules/Unit/activate';
import { buildRequirements, describedRequirements } from './Requirements';
import { Requirement } from '@civ-clone/core-requirement/Requirement';
import build from './Rules/City/build';
import deriveBuildRules from '../city/lib/deriveBuildRules';
import buildCost from './Rules/City/buildCost';
import buildingComplete from './Rules/City/buildingComplete';
import canJoinCity from './Rules/Unit/canJoinCity';
import joined from './Rules/Unit/joined';
import canStow from './Rules/Unit/canStow';
import cityCaptured from './Rules/City/captured';
import cityCreated from './Rules/City/created';
import created from './Rules/Unit/created';
import defeated from './Rules/Unit/defeated';
import destroyed from './Rules/Unit/destroyed';
import detonated from './Rules/Unit/detonated';
import expectedMovementCost from './Rules/Unit/expectedMovementCost';
import shortStepChance from './Rules/Unit/shortStepChance';
import halted from './Rules/Unit/halted';
import hold from './Rules/City/hold';
import impassable from './Rules/Unit/impassable';
import lostAtSea from './Rules/Unit/lostAtSea';
import moved from './Rules/Unit/moved';
import mayBePillaged from '@civ-clone/base-unit-action-pillage/lib/mayBePillaged';
import pillageTarget from '@civ-clone/base-unit-action-pillage/lib/pillageTarget';
import sharedWork from './Rules/Unit/shared-work';
import movementCost from './Rules/Unit/movementCost';
import playerAction from './Rules/Player/action';
import stowed from './Rules/Unit/stowed';
import combat from './Rules/Unit/combat';
import capture from './Rules/Unit/capture';
import UnitNationality from './UnitNationality';
import enslaved from './Rules/Unit/enslaved';
import retreated from './Rules/Unit/retreated';
import barricades from './Rules/Unit/barricades';
import zoneShots from './Rules/Unit/zoneShots';
import healing from './Rules/Unit/healing';
import strength from './Rules/Unit/strength';
import { hasFound } from './lib/unseen';
import { submergedRules } from '@civ-clone/base-unit-seen/lib/submerged';
import traits from './Rules/Unit/traits';
import transferred from './Rules/Unit/transferred';
import turnEnd from './Rules/Player/turnEnd';
import unitYield from './Rules/Unit/yield';
import upgrade from './Rules/Unit/upgrade';
import { registerUpgradedEmit } from '@civ-clone/base-unit-upgrade/lib/upgradedRules';
import unsupported from './Rules/Unit/unsupported';
import knowWork from './lib/ownWork';
import { unitTable } from './unitTable';
import validateMove from './Rules/Unit/validateMove';
import { Game, defaultGame } from '@civ-clone/core-game';

export const register = (game: Game): void => {
  // No city builds these, so they are nowhere else a loaded game could find them.
  game.classes.register(
    ...unitTable.filter(({ neverBuilt }) => neverBuilt).map(({ unit }) => unit)
  );

  game.classes.register(ArmyMembers, UnitNationality);
  knowWork(game);

  // First, so that no rule below can be asked about a unit before its traits are declared.
  game.rules.register(...traits());

  game.rules.register(
    ...action(game),
    ...activate(game.unitImprovements),
    ...build(game)
  );

  // Which units a city may build, from the entries in `Requirements`: their rules land where the build rules always
  //  were, between the rules above and below, so nothing else moves in the order rules run.
  game.requirements.add(deriveBuildRules(game), ...buildRequirements);
  game.requirements.add(null, ...describedRequirements);

  game.rules.register(
    ...buildCost(),
    ...buildingComplete(game),
    ...hold(game),
    ...cityCreated(
      game.cityBuilds,
      game.clients,
      game.units,
      game.rules,
      game.tileImprovements
    ),
    ...canJoinCity(game),
    ...joined(game),
    ...canStow(),
    ...cityCaptured(game),
    ...created(game.units, game.engine),
    ...defeated(game),
    ...destroyed(
      game.units,
      game.unitImprovements,
      game.engine,
      game.transports,
      game.unitLosses
    ),
    ...detonated(game),
    ...expectedMovementCost(),
    ...shortStepChance(),
    ...impassable(
      game.interactions,
      game.tileImprovements,
      game.workedTiles,
      game.rules
    ),
    ...halted(game.engine),
    ...lostAtSea(game.engine, game.unitLosses, game.transports),
    ...moved(
      game.transports,
      game.rules,
      game.rng,
      game.engine,
      game.cities,
      game.turn,
      game.interactions,
      game.units
    ),
    ...movementCost(game),
    ...sharedWork(game),
    ...playerAction(game.units),
    pillageTarget(
      'civ3-unit',
      mayBePillaged(game.rules, pillageable),
      pillageOrder
    ),
    ...stowed(game.rules, game.turn, game.units),
    // Submarines, and the missiles they carry: found by what detects them, or by running into one.
    ...submergedRules('civ3-unit', game, undefined, (vessel, player, tile) =>
      hasFound(vessel, player, tile, game)
    ),
    ...transferred(game.unitImprovements, game.engine, game.rules),
    ...turnEnd(game),
    ...attacks(game),
    ...wheels(game),
    ...strength(game),
    ...combat(game),
    ...retreated(game),
    // After its last shots, as whoever stops at a Barricade has still passed somebody on the way.
    ...zoneShots(game),
    ...barricades(game),
    ...capture(game),
    ...enslaved(game),
    ...healing(game),
    ...unitYield(game.transports),
    ...army(game),
    ...unsupported(game.engine),
    ...upgrade(game),
    ...validateMove()
  );

  registerUpgradedEmit(game.rules, game.engine, 'civ3-unit:unit/upgraded/emit');
};

// The plugin loader imports each package for this side effect. Until it passes
// a `Game` of its own, dropping it would produce a game with silently absent
// rules — no error, just wrong behaviour.
register(defaultGame);

export default register;
