import { isForeign } from '../../lib/nationOf';
import { Air, Land, Naval, NavalTransport } from '../../Types';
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
  Fortify,
  Move,
  Pillage,
  PlantForest,
  Sleep,
} from '../../Actions';
import Description, {
  EffectDescription,
} from '@civ-clone/core-rule/Description';
import {
  Barricade,
  Fortress,
  Irrigation,
  Mine,
  Pollution,
  Railroad,
  Road,
} from '../../../world/TileImprovements';
import { Hills, Mountains } from '../../../world/Terrains';
import { terrainEntry, terrainTable } from '../../../world/terrainTable';
import Action from '@civ-clone/core-unit/Action';
import Criterion from '@civ-clone/core-rule/Criterion';
import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import MovementCost from '@civ-clone/core-unit/Rules/MovementCost';
import { RAILROAD_MOVEMENT_RULE } from '../../RuleIds';
import { Engineering, ReplaceableParts } from '../../../science/Advances';
import Terrain from '@civ-clone/core-terrain/Terrain';
import Tile from '@civ-clone/core-world/Tile';
import TileImprovement from '@civ-clone/core-tile-improvement/TileImprovement';
import Unit from '@civ-clone/core-unit/Unit';
import { ChasquiScout, Keshik, Workers } from '../../Units';
import hasAbility from '../../lib/abilities';
import hasRiver from '../../../world/lib/river';
import governmentOf from '../../../government/lib/governmentOf';
import mayUseRoutesOn from '../../lib/routes';
import hasCivilizationTrait from '../../../civilization/lib/hasCivilizationTrait';

/** What it costs a land unit to enter `terrain`, or `null` for one the rules don't have. */
export const terrainMovementCost = (terrain: Terrain): number | null =>
  terrainEntry(terrain)?.moveCost ?? null;

/** A land unit moves this many tiles along a road for each of its moves. */
export const ROAD_SQUARES_PER_MOVE = 3;

/** How long each of a worker's jobs is, before the terrain and the worker's own speed (the rules file's `TFRM`). */
export const workerJobs: [
  job: typeof Action,
  length: number,
  improvement: typeof TileImprovement | null
][] = [
  [BuildMine, 12, Mine],
  [BuildIrrigation, 8, Irrigation],
  [BuildFortress, 16, Fortress],
  [BuildBarricade, 16, Barricade],
  [BuildRoad, 6, Road],
  [BuildRailroad, 12, Railroad],
  [PlantForest, 18, null],
  [ClearForest, 4, null],
  [ClearJungle, 16, null],
  [ClearSwamp, 16, null],
  [CleanPollution, 24, null],
];

/** A worker's own speed, before its player's government, civilization and advances. */
export const WORKER_SPEED = 2;
export const INDUSTRIOUS = 1.5;
export const WITH_REPLACEABLE_PARTS = 2;

/** One that was captured works half as fast. */
export const CAPTURED = 1 / 2;

/** How fast `unit` works: what a job's length is divided by. */
export const workerSpeed = (
  unit: Unit,
  game: Pick<Game, 'extension' | 'playerGovernments' | 'playerResearch'>
): number =>
  WORKER_SPEED *
  (isForeign(unit, game) ? CAPTURED : 1) *
  governmentOf(unit.player(), game).workRate *
  (hasCivilizationTrait(unit.player(), 'industrious') ? INDUSTRIOUS : 1) *
  (game.playerResearch.getByPlayer(unit.player()).completed(ReplaceableParts)
    ? WITH_REPLACEABLE_PARTS
    : 1);

/** The work a job of `length` is on `terrain`: more where the going is harder. */
export const jobWork = (length: number, terrain: Terrain): number =>
  length * (terrainMovementCost(terrain) ?? 1);

/** The turns a job of `length` takes on `terrain` at `speed`. */
export const jobTurns = (
  length: number,
  terrain: Terrain,
  speed: number
): number => Math.max(1, Math.ceil(jobWork(length, terrain) / speed));

const isLandUnit = new Criterion((unit: Unit) => unit instanceof Land),
  isMove = new Criterion(
    (unit: Unit, action: Action): boolean => action instanceof Move
  );

/** The turns each job's improvement takes an ordinary worker on each terrain it can be built on, for the Civilopedia. */
const jobDescriptions = (
  length: number,
  Improvement: typeof TileImprovement | null
): EffectDescription[] =>
  Improvement === null
    ? []
    : terrainTable
        .filter(
          ({ irrigation, mine, road, terrain }) =>
            (Improvement === Irrigation
              ? irrigation
              : Improvement === Mine
              ? mine
              : road) > 0
        )
        .map(({ terrain, moveCost }) => ({
          type: 'improvement_turns',
          subject: terrain,
          improvement: Improvement,
          value: Math.ceil((length * moveCost) / WORKER_SPEED),
          unit: Workers,
        }));

export const getRules = (
  game: Pick<
    Game,
    | 'extension'
    | 'playerGovernments'
    | 'playerResearch'
    | 'terrainFeatures'
    | 'tileImprovements'
    | 'transports'
  >
): MovementCost[] => {
  const hasRoute = (
      tile: Tile,
      ...Routes: (typeof TileImprovement)[]
    ): boolean =>
      game.tileImprovements
        .getByTile(tile)
        .some((improvement) =>
          Routes.some((Route) => improvement instanceof Route)
        ),
    // Whether `unit` has to ford a river: into its tile from one without it, as rivers here run over tiles rather than
    //  between them (`strength.ts`), until its player can bridge them.
    fords = (unit: Unit, action: Action): boolean =>
      hasRiver(action.to(), game.terrainFeatures) &&
      !hasRiver(action.from(), game.terrainFeatures) &&
      !game.playerResearch.getByPlayer(unit.player()).completed(Engineering),
    // Whether `unit` goes from one of `Routes` to the next. Whose land it is comes last, as most tiles have none.
    follows = (
      unit: Unit,
      action: Action,
      ...Routes: (typeof TileImprovement)[]
    ): boolean =>
      [action.from(), action.to()].every((tile) => hasRoute(tile, ...Routes)) &&
      [action.from(), action.to()].every((tile) =>
        mayUseRoutesOn(game, unit.player(), tile)
      ) &&
      !fords(unit, action);

  return [
    // One rule, not one for each terrain: it is the one asked most often of all, by every path worked out.
    new MovementCost(
      'civ3-unit:unit/movement-cost/move',
      isMove,
      isLandUnit,
      new Effect(
        (unit: Unit, action: Action): number =>
          terrainMovementCost(action.to().terrain()) ?? 1
      ),
      new Description(
        ...terrainTable.map(
          ({ terrain, moveCost }): EffectDescription => ({
            type: 'movement_cost',
            subject: terrain,
            value: moveCost,
          })
        )
      )
    ),
    new MovementCost(
      'civ3-unit:unit/movement-cost/air-and-naval',
      isMove,
      new Criterion(
        (unit: Unit) => unit instanceof Air || unit instanceof Naval
      ),
      new Effect(() => 1)
    ),
    new MovementCost(
      'civ3-unit:unit/movement-cost/road',
      isMove,
      isLandUnit,
      new Criterion((unit: Unit, action: Action): boolean =>
        follows(unit, action, Road, Railroad)
      ),
      new Effect((): number => 1 / ROAD_SQUARES_PER_MOVE),
      new Description({
        type: 'route_squares',
        subject: Road,
        value: ROAD_SQUARES_PER_MOVE,
      })
    ),

    // To those who go anywhere as if by road, rivers and all.
    new MovementCost(
      'civ3-unit:unit/movement-cost/all-terrain-as-road',
      isMove,
      isLandUnit,
      new Criterion((unit: Unit): boolean =>
        hasAbility(unit, 'allTerrainAsRoad', game)
      ),
      new Effect((): number => 1 / ROAD_SQUARES_PER_MOVE)
    ),

    // To those at home in the hills.
    new MovementCost(
      'civ3-unit:unit/movement-cost/hill-people',
      isMove,
      new Criterion(
        (unit: Unit): boolean =>
          unit instanceof Keshik || unit instanceof ChasquiScout
      ),
      new Criterion(
        (unit: Unit, action: Action): boolean =>
          action.to().terrain() instanceof Hills ||
          action.to().terrain() instanceof Mountains
      ),
      new Effect((): number => 1)
    ),

    // From one railroad to the next.
    new MovementCost(
      RAILROAD_MOVEMENT_RULE,
      isMove,
      isLandUnit,
      new Criterion((unit: Unit, action: Action): boolean =>
        follows(unit, action, Railroad)
      ),
      new Effect((): number => 0),
      new Description({ type: 'route_free', subject: Railroad })
    ),

    new MovementCost(
      'civ3-unit:unit/movement-cost/transported',
      isMove,
      isLandUnit,
      // `hasUnit`, as `getByUnit` answers no by throwing, and this is asked of every land unit's every move.
      new Criterion(
        (unit: Unit): boolean =>
          game.transports.hasUnit(unit) &&
          game.transports.getByUnit(unit).transport() instanceof NavalTransport
      ),
      new Effect((): number => 0)
    ),

    // An aircraft aboard a Carrier goes where it goes. Taking off costs as normal.
    new MovementCost(
      'civ3-unit:unit/movement-cost/transported/air',
      isMove,
      new Criterion((unit: Unit): boolean => unit instanceof Air),
      new Criterion(
        (unit: Unit, action: Action): boolean =>
          game.transports.hasUnit(unit) &&
          game.transports.getByUnit(unit).transport().tile() === action.to()
      ),
      new Effect((): number => 0)
    ),

    ...(
      [
        [Fortify, 1],
        [Pillage, 1],
        [Sleep, 0],
      ] as [typeof Action, number][]
    ).map(
      ([ActionType, moves]) =>
        new MovementCost(
          `civ3-unit:unit/movement-cost/action/${ActionType.name}`,
          new Criterion(
            (unit: Unit, action: Action): boolean =>
              action instanceof ActionType
          ),
          new Effect((): number => moves)
        )
    ),

    ...workerJobs.map(([Job, length, Improvement]) => {
      const descriptions = jobDescriptions(length, Improvement);

      return new MovementCost(
        `civ3-unit:unit/movement-cost/action/${Job.name}`,
        new Criterion(
          (unit: Unit, action: Action): boolean => action instanceof Job
        ),
        new Effect((unit: Unit): number =>
          // What there is to do, whoever does it: how much of it they do in a turn is their `WorkRate`.
          jobWork(length, unit.tile().terrain())
        ),
        ...(descriptions.length > 0 ? [new Description(...descriptions)] : [])
      );
    }),
  ];
};

export default getRules;
