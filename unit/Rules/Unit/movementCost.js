"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = exports.jobTurns = exports.jobWork = exports.workerSpeed = exports.CAPTURED = exports.WITH_REPLACEABLE_PARTS = exports.INDUSTRIOUS = exports.WORKER_SPEED = exports.workerJobs = exports.ROAD_SQUARES_PER_MOVE = exports.terrainMovementCost = void 0;
const nationOf_1 = require("../../lib/nationOf");
const Types_1 = require("../../Types");
const Actions_1 = require("../../Actions");
const Description_1 = require("@civ-clone/core-rule/Description");
const TileImprovements_1 = require("../../../world/TileImprovements");
const Terrains_1 = require("../../../world/Terrains");
const terrainTable_1 = require("../../../world/terrainTable");
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const MovementCost_1 = require("@civ-clone/core-unit/Rules/MovementCost");
const RuleIds_1 = require("../../RuleIds");
const Advances_1 = require("../../../science/Advances");
const Units_1 = require("../../Units");
const abilities_1 = require("../../lib/abilities");
const river_1 = require("../../../world/lib/river");
const governmentOf_1 = require("../../../government/lib/governmentOf");
const routes_1 = require("../../lib/routes");
const hasCivilizationTrait_1 = require("../../../civilization/lib/hasCivilizationTrait");
/** What it costs a land unit to enter `terrain`, or `null` for one the rules don't have. */
const terrainMovementCost = (terrain) => { var _a, _b; return (_b = (_a = (0, terrainTable_1.terrainEntry)(terrain)) === null || _a === void 0 ? void 0 : _a.moveCost) !== null && _b !== void 0 ? _b : null; };
exports.terrainMovementCost = terrainMovementCost;
/** A land unit moves this many tiles along a road for each of its moves. */
exports.ROAD_SQUARES_PER_MOVE = 3;
/** How long each of a worker's jobs is, before the terrain and the worker's own speed (the rules file's `TFRM`). */
exports.workerJobs = [
    [Actions_1.BuildMine, 12, TileImprovements_1.Mine],
    [Actions_1.BuildIrrigation, 8, TileImprovements_1.Irrigation],
    [Actions_1.BuildFortress, 16, TileImprovements_1.Fortress],
    [Actions_1.BuildBarricade, 16, TileImprovements_1.Barricade],
    [Actions_1.BuildRoad, 6, TileImprovements_1.Road],
    [Actions_1.BuildRailroad, 12, TileImprovements_1.Railroad],
    [Actions_1.PlantForest, 18, null],
    [Actions_1.ClearForest, 4, null],
    [Actions_1.ClearJungle, 16, null],
    [Actions_1.ClearSwamp, 16, null],
    [Actions_1.CleanPollution, 24, null],
];
/** A worker's own speed, before its player's government, civilization and advances. */
exports.WORKER_SPEED = 2;
exports.INDUSTRIOUS = 1.5;
exports.WITH_REPLACEABLE_PARTS = 2;
/** One that was captured works half as fast. */
exports.CAPTURED = 1 / 2;
/** How fast `unit` works: what a job's length is divided by. */
const workerSpeed = (unit, game) => exports.WORKER_SPEED *
    ((0, nationOf_1.isForeign)(unit, game) ? exports.CAPTURED : 1) *
    (0, governmentOf_1.default)(unit.player(), game).workRate *
    ((0, hasCivilizationTrait_1.default)(unit.player(), 'industrious') ? exports.INDUSTRIOUS : 1) *
    (game.playerResearch.getByPlayer(unit.player()).completed(Advances_1.ReplaceableParts)
        ? exports.WITH_REPLACEABLE_PARTS
        : 1);
exports.workerSpeed = workerSpeed;
/** The work a job of `length` is on `terrain`: more where the going is harder. */
const jobWork = (length, terrain) => { var _a; return length * ((_a = (0, exports.terrainMovementCost)(terrain)) !== null && _a !== void 0 ? _a : 1); };
exports.jobWork = jobWork;
/** The turns a job of `length` takes on `terrain` at `speed`. */
const jobTurns = (length, terrain, speed) => Math.max(1, Math.ceil((0, exports.jobWork)(length, terrain) / speed));
exports.jobTurns = jobTurns;
const isLandUnit = new Criterion_1.default((unit) => unit instanceof Types_1.Land), isMove = new Criterion_1.default((unit, action) => action instanceof Actions_1.Move);
/** The turns each job's improvement takes an ordinary worker on each terrain it can be built on, for the Civilopedia. */
const jobDescriptions = (length, Improvement) => Improvement === null
    ? []
    : terrainTable_1.terrainTable
        .filter(({ irrigation, mine, road, terrain }) => (Improvement === TileImprovements_1.Irrigation
        ? irrigation
        : Improvement === TileImprovements_1.Mine
            ? mine
            : road) > 0)
        .map(({ terrain, moveCost }) => ({
        type: 'improvement_turns',
        subject: terrain,
        improvement: Improvement,
        value: Math.ceil((length * moveCost) / exports.WORKER_SPEED),
        unit: Units_1.Workers,
    }));
const getRules = (game) => {
    const hasRoute = (tile, ...Routes) => game.tileImprovements
        .getByTile(tile)
        .some((improvement) => Routes.some((Route) => improvement instanceof Route)), 
    // Whether `unit` has to ford a river: into its tile from one without it, as rivers here run over tiles rather than
    //  between them (`strength.ts`), until its player can bridge them.
    fords = (unit, action) => (0, river_1.default)(action.to(), game.terrainFeatures) &&
        !(0, river_1.default)(action.from(), game.terrainFeatures) &&
        !game.playerResearch.getByPlayer(unit.player()).completed(Advances_1.Engineering), 
    // Whether `unit` goes from one of `Routes` to the next. Whose land it is comes last, as most tiles have none.
    follows = (unit, action, ...Routes) => [action.from(), action.to()].every((tile) => hasRoute(tile, ...Routes)) &&
        [action.from(), action.to()].every((tile) => (0, routes_1.default)(game, unit.player(), tile)) &&
        !fords(unit, action);
    return [
        // One rule, not one for each terrain: it is the one asked most often of all, by every path worked out.
        new MovementCost_1.default('civ3-unit:unit/movement-cost/move', isMove, isLandUnit, new Effect_1.default((unit, action) => { var _a; return (_a = (0, exports.terrainMovementCost)(action.to().terrain())) !== null && _a !== void 0 ? _a : 1; }), new Description_1.default(...terrainTable_1.terrainTable.map(({ terrain, moveCost }) => ({
            type: 'movement_cost',
            subject: terrain,
            value: moveCost,
        })))),
        new MovementCost_1.default('civ3-unit:unit/movement-cost/air-and-naval', isMove, new Criterion_1.default((unit) => unit instanceof Types_1.Air || unit instanceof Types_1.Naval), new Effect_1.default(() => 1)),
        new MovementCost_1.default('civ3-unit:unit/movement-cost/road', isMove, isLandUnit, new Criterion_1.default((unit, action) => follows(unit, action, TileImprovements_1.Road, TileImprovements_1.Railroad)), new Effect_1.default(() => 1 / exports.ROAD_SQUARES_PER_MOVE), new Description_1.default({
            type: 'route_squares',
            subject: TileImprovements_1.Road,
            value: exports.ROAD_SQUARES_PER_MOVE,
        })),
        // To those who go anywhere as if by road, rivers and all.
        new MovementCost_1.default('civ3-unit:unit/movement-cost/all-terrain-as-road', isMove, isLandUnit, new Criterion_1.default((unit) => (0, abilities_1.default)(unit, 'allTerrainAsRoad', game)), new Effect_1.default(() => 1 / exports.ROAD_SQUARES_PER_MOVE)),
        // To those at home in the hills.
        new MovementCost_1.default('civ3-unit:unit/movement-cost/hill-people', isMove, new Criterion_1.default((unit) => unit instanceof Units_1.Keshik || unit instanceof Units_1.ChasquiScout), new Criterion_1.default((unit, action) => action.to().terrain() instanceof Terrains_1.Hills ||
            action.to().terrain() instanceof Terrains_1.Mountains), new Effect_1.default(() => 1)),
        // From one railroad to the next.
        new MovementCost_1.default(RuleIds_1.RAILROAD_MOVEMENT_RULE, isMove, isLandUnit, new Criterion_1.default((unit, action) => follows(unit, action, TileImprovements_1.Railroad)), new Effect_1.default(() => 0), new Description_1.default({ type: 'route_free', subject: TileImprovements_1.Railroad })),
        new MovementCost_1.default('civ3-unit:unit/movement-cost/transported', isMove, isLandUnit, 
        // `hasUnit`, as `getByUnit` answers no by throwing, and this is asked of every land unit's every move.
        new Criterion_1.default((unit) => game.transports.hasUnit(unit) &&
            game.transports.getByUnit(unit).transport() instanceof Types_1.NavalTransport), new Effect_1.default(() => 0)),
        // An aircraft aboard a Carrier goes where it goes. Taking off costs as normal.
        new MovementCost_1.default('civ3-unit:unit/movement-cost/transported/air', isMove, new Criterion_1.default((unit) => unit instanceof Types_1.Air), new Criterion_1.default((unit, action) => game.transports.hasUnit(unit) &&
            game.transports.getByUnit(unit).transport().tile() === action.to()), new Effect_1.default(() => 0)),
        ...[
            [Actions_1.Fortify, 1],
            [Actions_1.Pillage, 1],
            [Actions_1.Sleep, 0],
        ].map(([ActionType, moves]) => new MovementCost_1.default(`civ3-unit:unit/movement-cost/action/${ActionType.name}`, new Criterion_1.default((unit, action) => action instanceof ActionType), new Effect_1.default(() => moves))),
        ...exports.workerJobs.map(([Job, length, Improvement]) => {
            const descriptions = jobDescriptions(length, Improvement);
            return new MovementCost_1.default(`civ3-unit:unit/movement-cost/action/${Job.name}`, new Criterion_1.default((unit, action) => action instanceof Job), new Effect_1.default((unit) => 
            // What there is to do, whoever does it: how much of it they do in a turn is their `WorkRate`.
            (0, exports.jobWork)(length, unit.tile().terrain())), ...(descriptions.length > 0 ? [new Description_1.default(...descriptions)] : []));
        }),
    ];
};
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=movementCost.js.map