import mayBePillaged from '@civ-clone/base-unit-action-pillage/lib/mayBePillaged';
import { alsoIf, unitOrders } from '@civ-clone/base-unit-orders';
import {
  Action,
  hasMovesLeft,
  isCurrentTile,
} from '@civ-clone/core-unit/Rules/Action';
import { Air } from '../../Types';
import { heldBy, holderOf } from '@civ-clone/core-territory/TileOwner';
import {
  BuildBarricade,
  BuildFortress,
  BuildIrrigation,
  BuildMine,
  BuildRailroad,
  BuildRoad,
  CleanPollution,
  ClearForest,
  ClearJungle,
  ClearSwamp,
  PlantForest,
  RailroadTo,
  RoadTo,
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
import City from '@civ-clone/core-city/City';
import { Game } from '@civ-clone/core-game';
import hasWater from '../../../world/lib/hasWater';
import hasAbility from '../../lib/abilities';
import RansackCity from '../../../barbarians/RansackCity';
import isBarbarian from '@civ-clone/base-civilization-barbarian/isBarbarian';
import Criterion from '@civ-clone/core-rule/Criterion';
import DelayedAction from '@civ-clone/core-unit/DelayedAction';
import { isLandUnitAtSea } from '@civ-clone/base-unit-orders/sleepAboard';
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
import { Peace } from '@civ-clone/library-diplomacy/Declarations';
import { standsBeside } from '../../../structures/lib/structures';
import Terrain from '@civ-clone/core-terrain/Terrain';
import StealthAttack from '../../../bombard/StealthAttack';
import { stealthTargets } from '../../../bombard/lib/stealth';
import Tile from '@civ-clone/core-world/Tile';
import TileImprovement from '@civ-clone/core-tile-improvement/TileImprovement';
import Unit from '@civ-clone/core-unit/Unit';
import UnitAction from '@civ-clone/core-unit/Action';
import { tileHasCity } from '@civ-clone/base-unit-action-rules/lib/criteria/domain';
import { canEnterCriterion } from '@civ-clone/core-unit/Rules/CanEnter';
import {
  cleanPollution,
  requiresImprovement,
} from '@civ-clone/base-unit-action-rules/lib/criteria/worker';
import actionRules, {
  ActionRow,
  Perform,
  actionId,
} from '@civ-clone/base-unit-action-rules/lib/actionRules';
import Colony from '../../../colonies/Colony';
import { Airfield, Outpost, RadarTower } from '../../../structures/Structures';
import { attacksUnnoticed } from '../../lib/nationality';
import { ArmyUnit } from '../../Units';
import { feelingItsWay } from '../../lib/unseen';
import { ordersView } from '@civ-clone/base-unit-orders/ordersView';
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
    cities: cityRegistry,
    interactions: interactionRegistry,
    playerResearch: playerResearchRegistry,
    rules: ruleRegistry,
    terrainFeatures: terrainFeatureRegistry,
    tileImprovements: tileImprovementRegistry,
    turn,
    workedTiles: workedTileRegistry,
  } = game;

  // The units as whoever is given the orders knows them.
  const view = ordersView(game),
    { units: unitRegistry, asking } = view;

  // A treaty partner's land (`treatyPartner`).
  const partnerOf = (unit: Unit, tile: Tile): Player | null =>
      treatyPartner(
        unit,
        tile,
        interactionRegistry,
        tileImprovementRegistry,
        workedTileRegistry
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
    isPillageable = mayBePillaged(ruleRegistry, pillageable),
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
    ];

  const {
      partners: { isLetIn },
      routePlanner,
      rows,
    } = unitOrders(
      game,
      {
        partnerOf,
        pillageable,
        pillagedPartnerOf,
        pillageCriteria,
        isHarmless,
        // Those who can't defend themselves don't defend a city either.
        defends: (unit: Unit): boolean => !isDefenceless(unit),
        unnoticed: (unit: Unit, to: Tile): boolean =>
          attacksUnnoticed(unit, to, game),
        stepping: (action: UnitAction): UnitAction =>
          feelingItsWay(action, game),
        disbandProduction: (unit: Unit) => disbandProduction(unit, game),
      },
      view
    ),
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
    // What an attack needs beside what it does in any game.
    attackCriteria = [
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
      // From aboard a ship only the units trained for it attack.
      new Criterion(
        (unit: Unit, to: Tile, from: Tile = unit.tile()): boolean =>
          !isLandUnitAtSea(unit, from) || hasAbility(unit, 'amphibious', game)
      ),
    ],
    captureCityCriteria = [
      // Nor is a city taken while anybody at peace with us has somebody there: they'd be captured without a word of war.
      new Criterion((unit: Unit, to: Tile): boolean => !hasGuests(unit, to)),
      // An army with nobody in it takes no city, and the barbarians have to beat even those who can't defend themselves.
      new Criterion(
        (unit: Unit, to: Tile): boolean =>
          canCapture(unit) || unitRegistry.getByTile(to).length === 0
      ),
      new Criterion((unit: Unit): boolean => unit.attack().value() > 0),
    ];

  // The actions in the order they are offered: a computer player takes the first it is offered, and a menu lists them
  //  so.
  const actions: Action[] = actionRules(
    'civ3-unit',
    (
      [
        // Before `move`, so it's the first action for a tile an aircraft can land on: the arrow keys and the AI take the
        // first action. `move` is still offered there, so a GoTo (and the action menu) can fly over instead.
        rows.landAircraft,

        rows.move,

        // Onto a treaty partner's land: break the treaty or turn back, which spends the move's cost.
        rows.sneakMove,

        rows.abortMove,

        alsoIf(rows.attack, ...attackCriteria),

        {
          name: 'stealth-attack',
          criteria: [
            ...rows.attack.criteria,
            ...attackCriteria,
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

        alsoIf(rows.sneakAttack, ...attackCriteria),

        {
          ...alsoIf(rows.captureCity, ...captureCityCriteria),
          effect: (
            unit: Unit,
            to: Tile,
            from: Tile = unit.tile()
          ): UnitAction =>
            isBarbarian(unit.player())
              ? (new RansackCity(
                  from,
                  to,
                  unit,
                  cityRegistry.getByTile(to)!,
                  ruleRegistry,
                  game
                ) as UnitAction)
              : (rows.captureCity.effect as Perform)(unit, to, from),
        },

        alsoIf(rows.sneakCaptureCity, ...captureCityCriteria),

        {
          ...rows.pillage,
          effect: (
            unit: Unit,
            to: Tile,
            from: Tile = unit.tile()
          ): UnitAction =>
            unit instanceof ArmyUnit
              ? new ArmyPillage(
                  from,
                  to,
                  unit,
                  ruleRegistry,
                  tileImprovementRegistry,
                  turn,
                  game.pendingEffects
                )
              : (rows.pillage.effect as Perform)(unit, to, from),
        },

        // Pillaging a treaty partner's land breaks the treaty.
        rows.sneakPillage,

        rows.fortify,

        // Not a land unit `Stowed` aboard a transport, as it is asleep aboard already. One woken at sea goes back to
        //  sleep `Stowed`.
        rows.sleep,

        // Waking a unit that's asleep, fortified or busy with a job: its `Activate` rules
        //  (`activate.ts`) decide what that does. Not cargo: a unit `Stowed` aboard a transport is woken by unloading, and
        //  an aircraft collected by a Carrier stays active while stowed, so it would be offered this beside its own orders.
        rows.activate,

        rows.disband,

        rows.noOrders,

        rows.foundCity,

        // On one of its player's cities, where `found-city` is not offered, so the two can share a key. The size limit is
        // a `CanJoinCity` rule (`canJoinCity.ts`).
        rows.joinCity,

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

        alsoIf(
          rows.embark,
          // Nobody boards a ship in waters they may not enter themselves, unless they are on that land already.
          new Criterion(
            (unit: Unit, to: Tile, from: Tile = unit.tile()): boolean =>
              partnerOf(unit, to) === null ||
              isLetIn(unit, to) ||
              partnerOf(unit, from) === partnerOf(unit, to)
          )
        ),

        // `transportRegistry.hasUnit` first, as in `movementCost.ts`: it's asked of every tile beside every unit the AI
        //  considers moving. An aircraft takes off with a plain `Move` instead (`moved/take-off` unloads it), because
        //  `Disembark` ends the unit's turn, and an aircraft that has just taken off needs its moves. `moved/take-off`
        //  also unloads a unit that walks off a ship in a city with a `Move`.
        rows.disembark,

        // Off a ship onto a treaty partner's territory, in a game with borders: asked about as `sneak-move` is. Elsewhere a
        //  landing never is.
        rows.sneakDisembark,

        rows.abortDisembark,

        rows.unload,

        // Before `road-to` and `railroad-to`, which reuse the route it finds. The `GoTo` follows the route that was found
        //  to offer it, rather than searching for it again when it's performed.
        rows.goto,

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

        rows.setHomeCity,

        // Standing orders, run by the game's strategies (`base-strategy-explore`, `base-strategy-terrain-work`). Offered
        //  whether or not the game has the strategy: without it, the order hands the unit straight back.
        rows.explore,

        rows.automate,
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
