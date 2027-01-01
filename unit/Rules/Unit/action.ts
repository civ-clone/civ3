import {
  Action,
  hasMovesLeft,
  isCurrentTile,
  isNeighbouringTile,
} from '@civ-clone/core-unit/Rules/Action';
import { Air, Land as LandUnit, NavalTransport } from '../../Types';
import { heldBy, holderOf } from '@civ-clone/core-territory/TileOwner';
import {
  AbortMove,
  Activate,
  Attack,
  Automate,
  BuildBarricade,
  BuildFortress,
  BuildIrrigation,
  BuildMine,
  BuildRailroad,
  BuildRoad,
  CaptureCity,
  CleanPollution,
  ClearForest,
  ClearJungle,
  ClearSwamp,
  Disband,
  Disembark,
  Embark,
  Explore,
  Fortify,
  FoundCity,
  GoTo,
  JoinCity,
  LandAircraft,
  Move,
  NoOrders,
  Pillage,
  PlantForest,
  RailroadTo,
  RoadTo,
  SetHomeCity,
  Sleep,
  SneakAttack,
  SneakCaptureCity,
  SneakMove,
  SneakPillage,
  Unload,
} from '../../Actions';
import { disbandProduction } from '../../../city-orders/lib/given';
import Player from '@civ-clone/core-player/Player';
import {
  Forest,
  Grassland,
  Jungle,
  Plains,
  Swamp,
  Tundra,
} from '../../../world/Terrains';
import {
  Barricade,
  Fortress,
  Irrigation,
  Mine,
  Pollution,
  Railroad,
  Road,
} from '../../../world/TileImprovements';
import { Land, Water } from '@civ-clone/core-terrain/Types';
import { UnitRegistry } from '@civ-clone/core-unit/UnitRegistry';
import City from '@civ-clone/core-city/City';
import { Game } from '@civ-clone/core-game';
import hasWater from '../../../world/lib/hasWater';
import hasAbility from '../../lib/abilities';
import RansackCity from '../../../barbarians/RansackCity';
import isBarbarian from '@civ-clone/base-civilization-barbarian/isBarbarian';
import Criterion from '@civ-clone/core-rule/Criterion';
import DelayedAction from '@civ-clone/core-unit/DelayedAction';
import { ITransport } from '@civ-clone/core-unit-transport/Transport';
import Stowed from '@civ-clone/base-unit-action-embark/Busy/Stowed';
import { Sleep as SleepAboard, isLandUnitAtSea } from '../../lib/sleepAboard';
import RoutePlanner from '@civ-clone/base-unit-action-rules/lib/RoutePlanner';
import { mayAttackAgain } from './attacks';
import routeOrders from '../../lib/routeOrders';
import BuildOnCitySquare from '../BuildOnCitySquare';
import MayEnterLand from '@civ-clone/base-diplomacy/Rules/MayEnterLand';
import NonCombatant from '@civ-clone/base-unit-trait-non-combatant/NonCombatant';
import {
  TreatyLevel,
  hasTreatyLevel,
} from '@civ-clone/base-diplomacy/lib/treatyLevel';
import mayEnterLand from '@civ-clone/base-diplomacy/lib/mayEnterLand';
import treatyPartner, { isHarmless } from '../../lib/treatyPartner';
import { joinableCity } from '@civ-clone/base-unit-action-join-city/joinableCity';
import { Peace } from '@civ-clone/library-diplomacy/Declarations';
import { standsBeside } from '../../../structures/lib/structures';
import mayBePillaged from '@civ-clone/base-unit-action-pillage/lib/mayBePillaged';
import Terrain from '@civ-clone/core-terrain/Terrain';
import StealthAttack from '../../../bombard/StealthAttack';
import { stealthTargets } from '../../../bombard/lib/stealth';
import Tile from '@civ-clone/core-world/Tile';
import TileImprovement from '@civ-clone/core-tile-improvement/TileImprovement';
import Unit from '@civ-clone/core-unit/Unit';
import UnitAction from '@civ-clone/core-unit/Action';
import IgnoresZoneOfControl from '@civ-clone/base-unit-trait-ignores-zone-of-control/IgnoresZoneOfControl';
import { isA } from '@civ-clone/core-unit/traits';
import zoneOfControl from '@civ-clone/base-zone-of-control/lib/zoneOfControl';
import {
  attackCriteria as buildAttackCriteria,
  captureCityCriteria as buildCaptureCityCriteria,
} from '@civ-clone/base-unit-action-rules/lib/criteria/attack';
import { tileHasCity } from '@civ-clone/base-unit-action-rules/lib/criteria/domain';
import domainMoveCriteria from '@civ-clone/base-unit-action-rules/lib/criteria/move';
import { canEnterCriterion } from '@civ-clone/core-unit/Rules/CanEnter';
import landing from '@civ-clone/base-unit-action-rules/lib/criteria/landing';
import partnerCriteria from '@civ-clone/base-unit-action-rules/lib/criteria/partners';
import peaceCriteria from '@civ-clone/base-unit-action-rules/lib/criteria/peace';
import {
  cleanPollution,
  requiresImprovement,
} from '@civ-clone/base-unit-action-rules/lib/criteria/worker';
import orders from '@civ-clone/base-unit-action-rules/lib/criteria/orders';
import transport from '@civ-clone/base-unit-action-rules/lib/criteria/transport';
import actionRules, {
  ActionRow,
  actionId,
} from '@civ-clone/base-unit-action-rules/lib/actionRules';
import Colony from '../../../colonies/Colony';
import { Airfield, Outpost, RadarTower } from '../../../structures/Structures';
import { attacksUnnoticed } from '../../lib/nationality';
import { ArmyUnit } from '../../Units';
import { feelingItsWay } from '../../lib/unseen';
import ordersView from '../../lib/ordersView';
import isEnemy from '../../../bombard/lib/enemies';
import { canCapture, isDefenceless, isUndefended } from '../../lib/capture';
import mayPillage, { isScout } from '../../lib/mayPillage';
import { Engineering } from '../../../science/Advances';
import { Crusader } from '../../Units';
import Available from '@civ-clone/core-tile-improvement/Rules/Available';
import { canImproveCriterion } from '@civ-clone/base-unit-action-rules/lib/CanImprove';
import ArmyPillage from '../../ArmyPillage';
import { builderOn } from '../../../structures/lib/structures';
import Description from '@civ-clone/core-rule/Description';
import describedRule from '../../lib/describedRule';

/** A terrain conversion, and the terrains it changes (to its `result`). */
export type TerrainConversion = [
  (
    | typeof ClearJungle
    | typeof ClearForest
    | typeof PlantForest
    | typeof ClearSwamp
  ),
  ...(typeof Terrain)[]
];

/** The terrain each conversion changes, in the order its action rules are offered. */
export const terrainConversions: TerrainConversion[] = [
  [ClearJungle, Jungle],
  [ClearForest, Forest],
  [PlantForest, Plains, Grassland, Tundra],
  [ClearSwamp, Swamp],
];

/** What a conversion's action rule says it does, for the Civilopedia. */
export const terrainConversionDescription = ([
  ActionType,
  ...terrains
]: TerrainConversion): Description =>
  new Description(
    ...terrains.map((TerrainType: typeof Terrain) => ({
      type: 'converts_to',
      subject: TerrainType,
      terrain: ActionType.result,
    }))
  );

/** What a pillage takes, and in what order: nothing else on a tile, such as pollution, is pillaged. */
export const pillageOrder: (typeof TileImprovement)[] = [
  Colony as unknown as typeof TileImprovement,
  Airfield as unknown as typeof TileImprovement,
  Outpost as unknown as typeof TileImprovement,
  RadarTower as unknown as typeof TileImprovement,
  Barricade,
  Fortress,
  Irrigation,
  Mine,
  Railroad,
  Road,
];

/** Whether the rule set itself has `improvement` pillaged: an add-on's is for its `Pillageable` rules to say (`mayBePillaged`). */
export const pillageable = (improvement: TileImprovement): boolean =>
  pillageOrder.some(
    (Improvement: typeof TileImprovement): boolean =>
      improvement instanceof Improvement
  );

export const getRules = (game: Game): (Action | BuildOnCitySquare)[] => {
  const {
    cityGrowth: cityGrowthRegistry,
    cityNames: cityNameRegistry,
    cities: cityRegistry,
    engine,
    interactions: interactionRegistry,
    pathFinders: pathFinderRegistry,
    playerResearch: playerResearchRegistry,
    rules: ruleRegistry,
    strategies: strategyRegistry,
    strategyNotes: strategyNoteRegistry,
    terrainFeatures: terrainFeatureRegistry,
    tileImprovements: tileImprovementRegistry,
    transports: transportRegistry,
    turn,
    unitImprovements: unitImprovementRegistry,
    workedTiles: workedTileRegistry,
  } = game;

  // The units as whoever is given the orders knows them.
  const { units: unitRegistry, asking, knownTo } = ordersView(game);

  // Where an aircraft moving onto `to` would land, for `land-aircraft`.
  const { landsInCity, landingTransport, canLandAircraft } = landing({
    cityRegistry,
    unitRegistry,
  });

  // The routes the `goto`, `road-to` and `railroad-to` criteria find, kept for the actions their effects build
  // Every action's criteria are validated before any effect runs, so `goto` comes before
  //  `road-to` and `railroad-to`, which reuse its route.
  const routePlanner = new RoutePlanner({
    engine,
    pathFinderRegistry,
    ruleRegistry,
    strategyNoteRegistry,
  });

  // An attack or a capture only once any peace has expired; the sneak forms of each (and every covert action) break an
  //  active one.
  const {
      atPeace,
      allPeaceExpired,
      allAtPeace,
      ownerPeaceExpired,
      peaceWithOwner,
    } = peaceCriteria({ cityRegistry, interactionRegistry, unitRegistry }),
    canEnterCity = canEnterCriterion(ruleRegistry),
    // Whether somebody `unit`'s player is at peace with, other than the owner of the city there, has a unit on `tile`.
    hasGuests = (unit: Unit, tile: Tile): boolean => {
      const owner = cityRegistry.getByTile(tile)?.player();

      return unitRegistry
        .getByTile(tile)
        .map((other) => other.player())
        .some(
          (other) =>
            other !== unit.player() &&
            other !== owner &&
            interactionRegistry
              .getByPlayers(unit.player(), other)
              .some(
                (interaction) =>
                  interaction instanceof Peace && interaction.active()
              )
        );
    },
    // A `NonCombatant`, a unit with no attack and one that only bombards never attack.
    attackCriteria = [
      ...buildAttackCriteria({ cityRegistry, unitRegistry }),
      new Criterion((unit: Unit): boolean => mayAttackAgain(unit, game)),
      // Aircraft only bomb, and fight what comes to bomb.
      new Criterion((unit: Unit): boolean => !(unit instanceof Air)),
      // A city with nobody to defend it is taken, and those in it with it.
      new Criterion(
        (unit: Unit, to: Tile): boolean =>
          cityRegistry.getByTile(to) === null ||
          !canCapture(unit) ||
          !isUndefended(to, unit.player(), game) ||
          hasGuests(unit, to) ||
          !canEnterCity.validate(unit, to, unit.tile())
      ),
    ],
    captureCityCriteria = buildCaptureCityCriteria({
      cityRegistry,
      ruleRegistry,
      // Those who can't defend themselves don't defend a city either.
      unitRegistry: {
        getByTile: (tile: Tile): Unit[] =>
          unitRegistry.getByTile(tile).filter((unit) => !isDefenceless(unit)),
      } as UnitRegistry,
    });
  // Nor is a city taken while anybody at peace with us has somebody there: they'd be captured without a word of war.
  captureCityCriteria.push(
    new Criterion((unit: Unit, to: Tile): boolean => !hasGuests(unit, to))
  );
  // An army with nobody in it takes no city, and the barbarians have to beat even those who can't defend themselves.
  captureCityCriteria.push(
    new Criterion(
      (unit: Unit, to: Tile): boolean =>
        canCapture(unit) || unitRegistry.getByTile(to).length === 0
    ),
    new Criterion((unit: Unit): boolean => unit.attack().value() > 0)
  );

  // A treaty partner's land (`treatyPartner`).
  const partnerOf = (unit: Unit, tile: Tile): Player | null =>
      treatyPartner(
        unit,
        tile,
        interactionRegistry,
        tileImprovementRegistry,
        workedTileRegistry
      ),
    // Whether `tile` is a partner's land that a rule lets `unit` onto (`MayEnterLand`).
    isLetIn = (unit: Unit, tile: Tile): boolean => {
      const partner = partnerOf(unit, tile);

      return (
        partner !== null && mayEnterLand({ ruleRegistry }, unit, tile, partner)
      );
    },
    // `onPartnersLand` is the first of their actions' criteria: it's the cheap one that rules most tiles out (most
    //  tiles aren't worked).
    { movePartner, onPartnersLand, offPartnersLand } = partnerCriteria(
      {
        // Our own units on the tile already let another follow them without asking, but not one that was let in: a
        //  Settlers a rule lets onto a partner's land doesn't bring an army in after it, and nor do Workers, who need
        //  nobody's leave.
        unitRegistry: {
          getByTile: (tile: Tile): Unit[] =>
            unitRegistry
              .getByTile(tile)
              .filter((unit) => !isHarmless(unit) && !isLetIn(unit, tile)),
        } as UnitRegistry,
      },
      // One that a rule lets in breaks no treaty by walking there.
      (unit: Unit, tile: Tile): Player | null =>
        isLetIn(unit, tile) ? null : partnerOf(unit, tile)
    ),
    // Whose land pillaging `tile` damages. A city stops working a tile as another player's unit gets there, so one that
    //  was let in (`MayEnterLand`), its peace unbroken, would pillage it as nobody's: it's still the land of whoever
    //  let it in, where one of their cities could work it and no one else's could.
    pillagedPartnerOf = (unit: Unit, tile: Tile): Player | null => {
      const partner = partnerOf(unit, tile),
        colonist =
          partner === null
            ? builderOn(tile, { tileImprovements: tileImprovementRegistry })
            : null;

      // A colony or a structure is a partner's own, though the land round it is nobody's.
      if (
        colonist !== null &&
        colonist !== unit.player() &&
        !unit.hasTrait(NonCombatant) &&
        hasTreatyLevel(
          { interactionRegistry },
          unit.player(),
          colonist,
          TreatyLevel.Peace
        )
      ) {
        return colonist;
      }

      if (
        partner !== null ||
        holderOf(tile) !== null ||
        unit.hasTrait(NonCombatant) ||
        workedTileRegistry.getByTile(tile) !== null ||
        ruleRegistry.get(MayEnterLand).length === 0
      ) {
        return partner;
      }

      const owners = new Set(
          cityRegistry
            // With borders (core-territory), a city's land is what it holds.
            .filter(
              (city: City): boolean =>
                !city.destroyed() &&
                heldBy(city) === null &&
                city.tiles().includes(tile)
            )
            .map((city: City): Player => city.player())
        ),
        [owner] = owners;

      return owners.size === 1 &&
        owner !== unit.player() &&
        hasTreatyLevel(
          { interactionRegistry },
          unit.player(),
          owner,
          TreatyLevel.Peace
        ) &&
        mayEnterLand({ ruleRegistry }, unit, tile, owner)
        ? owner
        : null;
    },
    { pillagingPartnersLand, notPillagingPartnersLand } = partnerCriteria(
      { unitRegistry },
      pillagedPartnerOf
    );

  const isPillageable = mayBePillaged(ruleRegistry, pillageable),
    pillageCriteria = [
      hasMovesLeft,
      isCurrentTile,
      new Criterion((unit: Unit): boolean => mayPillage(unit)),
      // An add-on's improvements too (`Pillageable`).
      new Criterion((unit: Unit, to: Tile): boolean =>
        tileImprovementRegistry.getByTile(to).some(isPillageable)
      ),
      // Whoever explores walks over a partner's land unasked, so has no treaty to break there: they leave it as it is.
      new Criterion((unit: Unit, to: Tile): boolean => {
        const holder =
          holderOf(to) ??
          builderOn(to, { tileImprovements: tileImprovementRegistry });

        return (
          !isScout(unit) ||
          holder === null ||
          holder === unit.player() ||
          isEnemy(holder, unit.player(), game)
        );
      }),
    ],
    // Never on a city's tile.
    notInCity = new Criterion(
      (unit: Unit, to: Tile): boolean => cityRegistry.getByTile(to) === null
    ),
    // This is analogous to the original Civilization unit adjacency rules.
    // You may only move your `Unit` to the `Tile` if...
    moveCriteria = domainMoveCriteria(
      { cityRegistry, ruleRegistry, unitRegistry },
      zoneOfControl(unitRegistry, {
        exemptMovers: [
          // ...it's not a `LandUnit` (`Air`, and `Naval` `Unit`s can ignore adjacency `Rule`s)...
          (unit: Unit, to: Tile, from: Tile): boolean => !isA(unit, LandUnit),
          // ...it ignores zones of control...
          (unit: Unit, to: Tile): boolean =>
            unit.hasTrait(IgnoresZoneOfControl),
        ],
        // ...there's not an enemy `Unit` adjacent to the current `Tile` and also the target `Tile`...
        exerts: (tileUnit: Unit, unit: Unit): boolean =>
          isA(tileUnit, LandUnit) &&
          // Ignore `LandUnit`s in `Transport` on `Water`
          tileUnit.tile().terrain() instanceof Land &&
          tileUnit.player() !== unit.player(),
        exemptMoves: [
          // ...unless you're moving to a `Tile` that already has one of your `Unit`s on...
          (unit: Unit, to: Tile, from: Tile): boolean =>
            unitRegistry
              .getByTile(to)
              .filter(
                (tileUnit: Unit): boolean => tileUnit.player() === unit.player()
              ).length > 0,
          // ...or to, or from, one of your `City`s.
          (unit: Unit, to: Tile, from: Tile): boolean =>
            [from, to]
              .map((tile) => cityRegistry.getByTile(tile))
              .some(
                (city) =>
                  city instanceof City && city.player() === unit.player()
              ),
        ],
      })
    );

  // Terrain work, boarding and leaving transports, and the orders a unit is given on its own tile.
  const {
      fortifyCriteria,
      sleepCriteria,
      activateCriteria,
      disbandCriteria,
      noOrdersCriteria,
      foundCityCriteria,
      joinCityCriteria,
      setHomeCityCriteria,
      exploreCriteria,
      automateCriteria,
    } = orders({ cityRegistry, ruleRegistry, unitImprovementRegistry }),
    { embarkCriteria, disembarkCriteria, unloadCriteria } = transport({
      ruleRegistry,
      transportRegistry,
      unitRegistry,
    }),
    // Not a land unit at sea, aboard a transport.
    notAtSea = new Criterion(
      (unit: Unit, to: Tile, from: Tile = unit.tile()): boolean =>
        !isLandUnitAtSea(unit, from)
    );

  // From aboard a ship only the units trained for it attack.
  const canAttackFromHere = new Criterion(
    (unit: Unit, to: Tile, from: Tile = unit.tile()): boolean =>
      !isLandUnitAtSea(unit, from) || hasAbility(unit, 'amphibious', game)
  );

  // Landing from a ship, whoever's land it is, but not onto another player's units or into its city: an empty one is
  //  captured, not walked into.
  const landingCriteria = [
      ...disembarkCriteria,
      new Criterion((unit: Unit, to: Tile): boolean =>
        unitRegistry
          .getByTile(to)
          .every(
            (tileUnit: Unit): boolean => tileUnit.player() === unit.player()
          )
      ),
      new Criterion((unit: Unit, to: Tile): boolean => {
        const city = cityRegistry.getByTile(to);

        return city === null || city.player() === unit.player();
      }),
    ],
    // Off onto territory a treaty partner holds (core-territory), in a game with borders. Elsewhere a landing is free,
    //  as it was, on a partner's worked and improved land too.
    trespassesOnHeld = (unit: Unit, to: Tile, from: Tile): boolean =>
      holderOf(to) !== null && movePartner(unit, to, from) !== null,
    offHeldLand = new Criterion(
      (unit: Unit, to: Tile, from: Tile = unit.tile()): boolean =>
        !trespassesOnHeld(unit, to, from)
    ),
    // Only from sea: in port a unit aboard can walk ashore, which `sneak-move` and `abort-move` ask about already.
    ontoHeldLand = new Criterion(
      (unit: Unit, to: Tile, from: Tile = unit.tile()): boolean =>
        !from.isLand() && trespassesOnHeld(unit, to, from)
    ),
    sneakAshore = (
      unit: Unit,
      to: Tile,
      from: Tile = unit.tile()
    ): UnitAction =>
      new SneakMove(
        from,
        to,
        unit,
        movePartner(unit, to, from)!,
        ruleRegistry,
        transportRegistry.getByUnit(unit).transport()
      ) as UnitAction;

  // The actions in the order they are offered: a computer player takes the first it is offered, and a menu lists them
  //  so.
  const actions: Action[] = actionRules(
    'civ3-unit',
    (
      [
        // Before `move`, so it's the first action for a tile an aircraft can land on: the arrow keys and the AI take the
        // first action. `move` is still offered there, so a GoTo (and the action menu) can fly over instead.
        {
          name: 'land-aircraft',
          criteria: [
            isNeighbouringTile,
            hasMovesLeft,
            new Criterion((unit: Unit, to: Tile): boolean =>
              canLandAircraft(unit, to)
            ),
            new Criterion((unit: Unit, to: Tile): boolean =>
              unitRegistry
                .getByTile(to)
                .every(
                  (tileUnit: Unit): boolean =>
                    tileUnit.player() === unit.player()
                )
            ),
            // An add-on's `CanEnter` rules can keep it off the square, as they do a move.
            canEnterCriterion(ruleRegistry),
          ],
          effect: (
            unit: Unit,
            to: Tile,
            from: Tile = unit.tile()
          ): UnitAction =>
            new LandAircraft(
              from,
              to,
              unit,
              // A city with a Carrier in it: land in the city.
              landsInCity(unit, to) ? null : landingTransport(unit, to),
              ruleRegistry
            ) as UnitAction,
        },

        {
          name: 'move',
          criteria: [...moveCriteria, offPartnersLand],
          effect: (
            unit: Unit,
            to: Tile,
            from: Tile = unit.tile()
          ): UnitAction =>
            feelingItsWay(
              new Move(from, to, unit, ruleRegistry) as UnitAction,
              game
            ),
        },

        // Onto a treaty partner's land: break the treaty or turn back, which spends the move's cost.
        {
          name: 'sneak-move',
          criteria: [onPartnersLand, ...moveCriteria],
          effect: (
            unit: Unit,
            to: Tile,
            from: Tile = unit.tile()
          ): UnitAction =>
            feelingItsWay(
              new SneakMove(
                from,
                to,
                unit,
                movePartner(unit, to, from)!,
                ruleRegistry
              ) as UnitAction,
              game
            ),
        },

        {
          name: 'abort-move',
          criteria: [onPartnersLand, ...moveCriteria],
          effect: (
            unit: Unit,
            to: Tile,
            from: Tile = unit.tile()
          ): UnitAction =>
            new AbortMove(
              from,
              to,
              unit,
              movePartner(unit, to, from)!,
              ruleRegistry
            ) as UnitAction,
        },

        {
          name: 'attack',
          criteria: [
            ...attackCriteria,
            canAttackFromHere,
            new Criterion(
              (unit: Unit, to: Tile, from: Tile = unit.tile()): boolean =>
                attacksUnnoticed(unit, to, game) ||
                allPeaceExpired.validate(unit, to, from)
            ),
          ],
          effect: (
            unit: Unit,
            to: Tile,
            from: Tile = unit.tile()
          ): UnitAction =>
            new Attack(from, to, unit, ruleRegistry, knownTo(unit), game.rng),
        },

        {
          name: 'stealth-attack',
          criteria: [
            ...attackCriteria,
            canAttackFromHere,
            new Criterion(
              (unit: Unit, to: Tile, from: Tile = unit.tile()): boolean =>
                attacksUnnoticed(unit, to, game) ||
                allPeaceExpired.validate(unit, to, from)
            ),
            new Criterion(
              (unit: Unit, to: Tile): boolean =>
                stealthTargets(unit, to, game).length > 0
            ),
          ],
          effect: (
            unit: Unit,
            to: Tile,
            from: Tile = unit.tile()
          ): UnitAction => new StealthAttack(from, to, unit, game),
        },

        {
          name: 'sneak-attack',
          criteria: [
            ...attackCriteria,
            canAttackFromHere,
            allAtPeace,
            new Criterion(
              (unit: Unit, to: Tile): boolean =>
                !attacksUnnoticed(unit, to, game)
            ),
          ],
          effect: (
            unit: Unit,
            to: Tile,
            from: Tile = unit.tile()
          ): UnitAction => {
            const enemies = Array.from(
              new Set(
                unitRegistry
                  .getByTile(to)
                  .filter((tileUnit) =>
                    interactionRegistry
                      .getByPlayers(unit.player(), tileUnit.player())
                      .some(
                        (interaction): interaction is Peace =>
                          interaction instanceof Peace && interaction.active()
                      )
                  )
                  .map((unit) => unit.player())
              )
            );

            if (enemies.length > 1) {
              console.warn('Multiple targets for declaring war:');
              console.warn(enemies);
              console.warn('core-unit/Rules/Unit/action.ts');
            }

            return new SneakAttack(
              from,
              to,
              unit,
              enemies[0],
              ruleRegistry,
              knownTo(unit)
            ) as UnitAction;
          },
        },

        {
          name: 'capture-city',
          criteria: [...captureCityCriteria, ownerPeaceExpired],
          effect: (
            unit: Unit,
            to: Tile,
            from: Tile = unit.tile()
          ): UnitAction => {
            const city = cityRegistry.getByTile(to)!;

            if (isBarbarian(unit.player())) {
              return new RansackCity(
                from,
                to,
                unit,
                city,
                ruleRegistry,
                game
              ) as UnitAction;
            }

            return new CaptureCity(
              from,
              to,
              unit,
              city,
              ruleRegistry
            ) as UnitAction;
          },
        },

        {
          name: 'sneak-capture-city',
          criteria: [...captureCityCriteria, peaceWithOwner],
          effect: (
            unit: Unit,
            to: Tile,
            from: Tile = unit.tile()
          ): UnitAction => {
            const city = cityRegistry.getByTile(to)!;

            return new SneakCaptureCity(
              from,
              to,
              unit,
              city,
              city.player(),
              ruleRegistry
            ) as UnitAction;
          },
        },

        {
          name: 'pillage',
          criteria: [...pillageCriteria, notInCity, notPillagingPartnersLand],
          effect: (
            unit: Unit,
            to: Tile,
            from: Tile = unit.tile()
          ): UnitAction =>
            new (unit instanceof ArmyUnit ? ArmyPillage : Pillage)(
              from,
              to,
              unit,
              ruleRegistry,
              tileImprovementRegistry,
              turn,
              game.pendingEffects
            ),
        },

        // Pillaging a treaty partner's land breaks the treaty.
        {
          name: 'sneak-pillage',
          criteria: [...pillageCriteria, notInCity, pillagingPartnersLand],
          effect: (
            unit: Unit,
            to: Tile,
            from: Tile = unit.tile()
          ): UnitAction =>
            new SneakPillage(
              from,
              to,
              unit,
              pillagedPartnerOf(unit, to)!,
              ruleRegistry,
              tileImprovementRegistry,
              turn,
              game.pendingEffects
            ) as UnitAction,
        },

        {
          name: 'fortify',
          criteria: [...fortifyCriteria],
          effect: (
            unit: Unit,
            to: Tile,
            from: Tile = unit.tile()
          ): UnitAction =>
            new Fortify(
              from,
              to,
              unit,
              ruleRegistry,
              turn,
              unitImprovementRegistry,
              game.pendingEffects
            ),
        },

        // Not a land unit `Stowed` aboard a transport, as it is asleep aboard already. One woken at sea goes back to
        //  sleep `Stowed`.
        {
          name: 'sleep',
          criteria: [
            ...sleepCriteria,
            new Criterion(
              (unit: Unit): boolean =>
                !(isA(unit, LandUnit) && unit.busy() instanceof Stowed)
            ),
          ],
          effect: (
            unit: Unit,
            to: Tile,
            from: Tile = unit.tile()
          ): UnitAction =>
            isLandUnitAtSea(unit, from)
              ? new SleepAboard(
                  from,
                  to,
                  unit,
                  ruleRegistry,
                  turn,
                  unitRegistry
                )
              : new Sleep(from, to, unit, ruleRegistry, turn, unitRegistry),
        },

        // Waking a unit that's asleep, fortified or busy with a job: its `Activate` rules
        //  (`activate.ts`) decide what that does. Not cargo: a unit `Stowed` aboard a transport is woken by unloading, and
        //  an aircraft collected by a Carrier stays active while stowed, so it would be offered this beside its own orders.
        {
          name: 'activate',
          criteria: [...activateCriteria],
          effect: (
            unit: Unit,
            to: Tile,
            from: Tile = unit.tile()
          ): UnitAction => new Activate(from, to, unit, ruleRegistry),
        },

        {
          name: 'disband',
          criteria: [...disbandCriteria],
          effect: (
            unit: Unit,
            to: Tile,
            from: Tile = unit.tile()
          ): UnitAction =>
            new Disband(
              from,
              to,
              unit,
              ruleRegistry,
              disbandProduction(unit, game)
            ),
        },

        {
          name: 'no-orders',
          criteria: [...noOrdersCriteria],
          effect: (
            unit: Unit,
            to: Tile,
            from: Tile = unit.tile()
          ): UnitAction => new NoOrders(from, to, unit, ruleRegistry),
        },

        {
          name: 'found-city',
          criteria: [...foundCityCriteria],
          effect: (
            unit: Unit,
            to: Tile,
            from: Tile = unit.tile()
          ): UnitAction =>
            new FoundCity(
              from,
              to,
              unit,
              cityNameRegistry,
              ruleRegistry,
              workedTileRegistry
            ),
        },

        // On one of its player's cities, where `found-city` is not offered, so the two can share a key. The size limit is
        // a `CanJoinCity` rule (`canJoinCity.ts`).
        {
          name: 'join-city',
          criteria: [...joinCityCriteria],
          effect: (
            unit: Unit,
            to: Tile,
            from: Tile = unit.tile()
          ): UnitAction =>
            new JoinCity(
              from,
              to,
              unit,
              joinableCity(unit, from, cityRegistry, ruleRegistry)!,
              ruleRegistry,
              cityGrowthRegistry
            ),
        },

        // The improvements a unit builds, each with the action that builds it and what else it needs.
        ...(
          [
            [
              Irrigation,
              BuildIrrigation,
              new Criterion((unit: Unit, to: Tile): boolean =>
                hasWater(to, unit.player(), {
                  cities: cityRegistry,
                  playerResearch: playerResearchRegistry,
                  terrainFeatures: terrainFeatureRegistry,
                  tileImprovements: tileImprovementRegistry,
                })
              ),
            ],
            [Mine, BuildMine],
            [Road, BuildRoad],
            [
              Railroad,
              BuildRailroad,
              requiresImprovement({ tileImprovementRegistry }, Road),
            ],
            // Never on a city's tile.
            [
              Fortress,
              BuildFortress,
              new Criterion(
                (unit: Unit, to: Tile): boolean =>
                  !tileHasCity(to, cityRegistry)
              ),
            ],
            [
              Barricade,
              BuildBarricade,
              requiresImprovement({ tileImprovementRegistry }, Fortress),
            ],
          ] as [typeof TileImprovement, typeof DelayedAction, ...Criterion[]][]
        ).map(
          ([Improvement, ActionType, ...extra]: [
            typeof TileImprovement,
            typeof DelayedAction,
            ...Criterion[]
          ]): ActionRow => ({
            improvement: Improvement,
            // On a city's tile, only if no `BuildOnCitySquare` rule refuses it.
            extra: [
              ...extra,
              new Criterion(
                (unit: Unit, to: Tile): boolean =>
                  !tileHasCity(to, cityRegistry) ||
                  ruleRegistry
                    .process(BuildOnCitySquare, to, Improvement, unit.player())
                    .every((allowed: boolean): boolean => allowed)
              ),
              // Nothing is built beside a structure that couldn't have been put up beside it.
              new Criterion((unit: Unit, to: Tile): boolean =>
                standsBeside(to, Improvement, {
                  tileImprovements: tileImprovementRegistry,
                })
              ),
            ],
            effect: (
              unit: Unit,
              to: Tile,
              from: Tile = unit.tile()
            ): UnitAction =>
              new ActionType(
                from,
                to,
                unit,
                ruleRegistry,
                turn,
                game.pendingEffects
              ),
          })
        ),

        // A Crusader builds Fortresses, and does no other work.
        {
          name: 'crusader-fortress',
          criteria: [
            new Criterion((unit: Unit): boolean => unit instanceof Crusader),
            hasMovesLeft,
            isCurrentTile,
            new Criterion((unit: Unit, to: Tile): boolean =>
              ruleRegistry
                .get(Available)
                .some((rule: Available): boolean =>
                  rule.validate(to, Fortress, unit.player())
                )
            ),
            canImproveCriterion(Fortress, ruleRegistry),
            new Criterion(
              (unit: Unit, to: Tile): boolean =>
                !tileHasCity(to, cityRegistry) &&
                standsBeside(to, Fortress, {
                  tileImprovements: tileImprovementRegistry,
                })
            ),
          ],
          effect: (
            unit: Unit,
            to: Tile,
            from: Tile = unit.tile()
          ): UnitAction =>
            new BuildFortress(
              from,
              to,
              unit,
              ruleRegistry,
              turn,
              game.pendingEffects
            ),
        },

        // The terrain each conversion changes.
        ...terrainConversions.map(
          ([ActionType, ...terrains]: TerrainConversion): ActionRow => ({
            conversion: ActionType,
            terrains,
            extra:
              ActionType === PlantForest
                ? [
                    new Criterion((unit: Unit): boolean =>
                      playerResearchRegistry
                        .getByPlayer(unit.player())
                        .completed(Engineering)
                    ),
                  ]
                : [],
            effect: (
              unit: Unit,
              to: Tile,
              from: Tile = unit.tile()
            ): UnitAction =>
              new ActionType(
                from,
                to,
                unit,
                ruleRegistry,
                terrainFeatureRegistry,
                turn,
                game.pendingEffects
              ),
          })
        ),

        {
          name: 'clean-pollution',
          criteria: cleanPollution({ tileImprovementRegistry }, Pollution),
          effect: (
            unit: Unit,
            to: Tile,
            from: Tile = unit.tile()
          ): UnitAction =>
            new CleanPollution(
              from,
              to,
              unit,
              ruleRegistry,
              tileImprovementRegistry,
              turn,
              game.pendingEffects
            ),
        },

        {
          name: 'embark',
          criteria: [
            ...embarkCriteria,
            // Nobody boards a ship in waters they may not enter themselves, unless they are on that land already.
            new Criterion(
              (unit: Unit, to: Tile, from: Tile = unit.tile()): boolean =>
                partnerOf(unit, to) === null ||
                isLetIn(unit, to) ||
                partnerOf(unit, from) === partnerOf(unit, to)
            ),
          ],
          effect: (
            unit: Unit,
            to: Tile,
            from: Tile = unit.tile()
          ): UnitAction => {
            const [transport] = unitRegistry
              .getByTile(to)
              .filter(
                (tileUnit: Unit): boolean => tileUnit instanceof NavalTransport
              )
              .filter(
                (tileUnit: Unit): boolean =>
                  (tileUnit as NavalTransport).hasCapacity() &&
                  (tileUnit as NavalTransport).canStow(unit)
              );

            return new Embark(
              from,
              to,
              unit,
              transport as unknown as ITransport,
              ruleRegistry
            ) as UnitAction;
          },
        },

        // `transportRegistry.hasUnit` first, as in `movementCost.ts`: it's asked of every tile beside every unit the AI
        //  considers moving. An aircraft takes off with a plain `Move` instead (`moved/take-off` unloads it), because
        //  `Disembark` ends the unit's turn, and an aircraft that has just taken off needs its moves. `moved/take-off`
        //  also unloads a unit that walks off a ship in a city with a `Move`.
        {
          name: 'disembark',
          criteria: [...landingCriteria, offHeldLand],
          effect: (
            unit: Unit,
            to: Tile,
            from: Tile = unit.tile()
          ): UnitAction => {
            const transport = transportRegistry.getByUnit(unit).transport();

            return new Disembark(
              from,
              to,
              unit,
              transport,
              ruleRegistry
            ) as UnitAction;
          },
        },

        // Off a ship onto a treaty partner's territory, in a game with borders: asked about as `sneak-move` is. Elsewhere a
        //  landing never is.
        {
          name: 'sneak-disembark',
          criteria: [...landingCriteria, ontoHeldLand],
          effect: sneakAshore,
        },

        {
          name: 'abort-disembark',
          criteria: [...landingCriteria, ontoHeldLand],
          effect: (
            unit: Unit,
            to: Tile,
            from: Tile = unit.tile()
          ): UnitAction =>
            new AbortMove(
              from,
              to,
              unit,
              movePartner(unit, to, from)!,
              ruleRegistry
            ) as UnitAction,
        },

        {
          name: 'unload',
          criteria: [...unloadCriteria],
          effect: (
            unit: Unit,
            to: Tile,
            from: Tile = unit.tile()
          ): UnitAction => new Unload(from, to, unit, ruleRegistry),
        },

        // Before `road-to` and `railroad-to`, which reuse the route it finds. The `GoTo` follows the route that was found
        //  to offer it, rather than searching for it again when it's performed.
        {
          name: 'goto',
          criteria: [
            hasMovesLeft,
            new Criterion(
              (unit: Unit, to: Tile, from: Tile) =>
                to !== from && !to.isNeighbourOf(from)
            ),
            routePlanner.goTo(),
          ],
          effect: routePlanner.goToEffect(GoTo),
        },

        // Road to and Railroad to: a worker goes to a distant square, building on each
        //  square of the way where it's offered the build. Which of them a unit may be given is `routeOrders`'s.
        ...(
          [
            [RoadTo, 'road-to'],
            [RailroadTo, 'railroad-to'],
          ] as [typeof RoadTo | typeof RailroadTo, string][]
        ).map(
          ([RouteAction, name]): ActionRow => ({
            name,
            criteria: [
              hasMovesLeft,
              new Criterion(
                (unit: Unit, to: Tile, from: Tile) =>
                  to !== from && !to.isNeighbourOf(from)
              ),
              new Criterion((unit: Unit): boolean =>
                routeOrders(unit, playerResearchRegistry).includes(RouteAction)
              ),
              routePlanner.route(),
            ],
            effect: routePlanner.routeEffect(RouteAction),
          })
        ),

        {
          name: 'set-home-city',
          criteria: [...setHomeCityCriteria],
          effect: (unit: Unit, to: Tile, from: Tile): UnitAction =>
            new SetHomeCity(from, to, unit, ruleRegistry, cityRegistry),
        },

        // Standing orders, run by the game's strategies (`base-strategy-explore`, `base-strategy-terrain-work`). Offered
        //  whether or not the game has the strategy: without it, the order hands the unit straight back.
        {
          name: 'explore',
          // Land units that fight, and ships, but no land unit aboard one.
          criteria: [...exploreCriteria, notAtSea],
          effect: (
            unit: Unit,
            to: Tile,
            from: Tile = unit.tile()
          ): UnitAction =>
            new Explore(
              from,
              to,
              unit,
              ruleRegistry,
              strategyRegistry,
              strategyNoteRegistry,
              { pathFinderRegistry, unitRegistry: knownTo(unit) }
            ),
        },

        {
          name: 'automate',
          // Nor at sea, aboard a transport, as `explore`: it has no work to do from there.
          criteria: [...automateCriteria, notAtSea],
          effect: (
            unit: Unit,
            to: Tile,
            from: Tile = unit.tile()
          ): UnitAction =>
            new Automate(
              from,
              to,
              unit,
              ruleRegistry,
              strategyRegistry,
              strategyNoteRegistry,
              { pathFinderRegistry, unitRegistry: knownTo(unit) }
            ),
        },
      ] as ActionRow[]
    ).map(asking),
    {
      ruleRegistry,
      cityRegistry,
      unitRegistry,
    }
  );

  return [
    // The conversions' rules, made by `actionRules`, which takes no description: each as its own rule that says what it
    //  does, in the same place.
    ...actions.map((rule: Action): Action => {
      const conversion = terrainConversions.find(
        ([ActionType]: TerrainConversion): boolean =>
          rule.id() === actionId('civ3-unit', `terrain/${ActionType.name}`)
      );

      return conversion === undefined
        ? rule
        : describedRule(rule, terrainConversionDescription(conversion));
    }),
  ];
};

export default getRules;
