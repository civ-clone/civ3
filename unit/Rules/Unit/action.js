"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = exports.pillageable = exports.pillageOrder = exports.terrainConversionDescription = exports.terrainConversions = void 0;
const Action_1 = require("@civ-clone/core-unit/Rules/Action");
const Types_1 = require("../../Types");
const TileOwner_1 = require("@civ-clone/core-territory/TileOwner");
const Actions_1 = require("../../Actions");
const given_1 = require("../../../city-orders/lib/given");
const Terrains_1 = require("../../../world/Terrains");
const TileImprovements_1 = require("../../../world/TileImprovements");
const Types_2 = require("@civ-clone/core-terrain/Types");
const City_1 = require("@civ-clone/core-city/City");
const hasWater_1 = require("../../../world/lib/hasWater");
const abilities_1 = require("../../lib/abilities");
const RansackCity_1 = require("../../../barbarians/RansackCity");
const isBarbarian_1 = require("@civ-clone/base-civilization-barbarian/isBarbarian");
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const Stowed_1 = require("@civ-clone/base-unit-action-embark/Busy/Stowed");
const sleepAboard_1 = require("../../lib/sleepAboard");
const RoutePlanner_1 = require("@civ-clone/base-unit-action-rules/lib/RoutePlanner");
const attacks_1 = require("./attacks");
const routeOrders_1 = require("../../lib/routeOrders");
const BuildOnCitySquare_1 = require("../BuildOnCitySquare");
const MayEnterLand_1 = require("@civ-clone/base-diplomacy/Rules/MayEnterLand");
const NonCombatant_1 = require("@civ-clone/base-unit-trait-non-combatant/NonCombatant");
const treatyLevel_1 = require("@civ-clone/base-diplomacy/lib/treatyLevel");
const mayEnterLand_1 = require("@civ-clone/base-diplomacy/lib/mayEnterLand");
const treatyPartner_1 = require("../../lib/treatyPartner");
const joinableCity_1 = require("@civ-clone/base-unit-action-join-city/joinableCity");
const Declarations_1 = require("@civ-clone/library-diplomacy/Declarations");
const structures_1 = require("../../../structures/lib/structures");
const mayBePillaged_1 = require("@civ-clone/base-unit-action-pillage/lib/mayBePillaged");
const StealthAttack_1 = require("../../../bombard/StealthAttack");
const stealth_1 = require("../../../bombard/lib/stealth");
const IgnoresZoneOfControl_1 = require("@civ-clone/base-unit-trait-ignores-zone-of-control/IgnoresZoneOfControl");
const traits_1 = require("@civ-clone/core-unit/traits");
const zoneOfControl_1 = require("@civ-clone/base-zone-of-control/lib/zoneOfControl");
const attack_1 = require("@civ-clone/base-unit-action-rules/lib/criteria/attack");
const domain_1 = require("@civ-clone/base-unit-action-rules/lib/criteria/domain");
const move_1 = require("@civ-clone/base-unit-action-rules/lib/criteria/move");
const CanEnter_1 = require("@civ-clone/core-unit/Rules/CanEnter");
const landing_1 = require("@civ-clone/base-unit-action-rules/lib/criteria/landing");
const partners_1 = require("@civ-clone/base-unit-action-rules/lib/criteria/partners");
const peace_1 = require("@civ-clone/base-unit-action-rules/lib/criteria/peace");
const worker_1 = require("@civ-clone/base-unit-action-rules/lib/criteria/worker");
const orders_1 = require("@civ-clone/base-unit-action-rules/lib/criteria/orders");
const transport_1 = require("@civ-clone/base-unit-action-rules/lib/criteria/transport");
const actionRules_1 = require("@civ-clone/base-unit-action-rules/lib/actionRules");
const Colony_1 = require("../../../colonies/Colony");
const Structures_1 = require("../../../structures/Structures");
const nationality_1 = require("../../lib/nationality");
const Units_1 = require("../../Units");
const unseen_1 = require("../../lib/unseen");
const ordersView_1 = require("../../lib/ordersView");
const enemies_1 = require("../../../bombard/lib/enemies");
const capture_1 = require("../../lib/capture");
const mayPillage_1 = require("../../lib/mayPillage");
const Advances_1 = require("../../../science/Advances");
const Units_2 = require("../../Units");
const Available_1 = require("@civ-clone/core-tile-improvement/Rules/Available");
const CanImprove_1 = require("@civ-clone/base-unit-action-rules/lib/CanImprove");
const ArmyPillage_1 = require("../../ArmyPillage");
const structures_2 = require("../../../structures/lib/structures");
const Description_1 = require("@civ-clone/core-rule/Description");
const describedRule_1 = require("../../lib/describedRule");
/** The terrain each conversion changes, in the order its action rules are offered. */
exports.terrainConversions = [
    [Actions_1.ClearJungle, Terrains_1.Jungle],
    [Actions_1.ClearForest, Terrains_1.Forest],
    [Actions_1.PlantForest, Terrains_1.Plains, Terrains_1.Grassland, Terrains_1.Tundra],
    [Actions_1.ClearSwamp, Terrains_1.Swamp],
];
/** What a conversion's action rule says it does, for the Civilopedia. */
const terrainConversionDescription = ([ActionType, ...terrains]) => new Description_1.default(...terrains.map((TerrainType) => ({
    type: 'converts_to',
    subject: TerrainType,
    terrain: ActionType.result,
})));
exports.terrainConversionDescription = terrainConversionDescription;
/** What a pillage takes, and in what order: nothing else on a tile, such as pollution, is pillaged. */
exports.pillageOrder = [
    Colony_1.default,
    Structures_1.Airfield,
    Structures_1.Outpost,
    Structures_1.RadarTower,
    TileImprovements_1.Barricade,
    TileImprovements_1.Fortress,
    TileImprovements_1.Irrigation,
    TileImprovements_1.Mine,
    TileImprovements_1.Railroad,
    TileImprovements_1.Road,
];
/** Whether the rule set itself has `improvement` pillaged: an add-on's is for its `Pillageable` rules to say (`mayBePillaged`). */
const pillageable = (improvement) => exports.pillageOrder.some((Improvement) => improvement instanceof Improvement);
exports.pillageable = pillageable;
const getRules = (game) => {
    const { cityGrowth: cityGrowthRegistry, cityNames: cityNameRegistry, cities: cityRegistry, engine, interactions: interactionRegistry, pathFinders: pathFinderRegistry, playerResearch: playerResearchRegistry, rules: ruleRegistry, strategies: strategyRegistry, strategyNotes: strategyNoteRegistry, terrainFeatures: terrainFeatureRegistry, tileImprovements: tileImprovementRegistry, transports: transportRegistry, turn, unitImprovements: unitImprovementRegistry, workedTiles: workedTileRegistry, } = game;
    // The units as whoever is given the orders knows them.
    const { units: unitRegistry, asking, knownTo } = (0, ordersView_1.default)(game);
    // Where an aircraft moving onto `to` would land, for `land-aircraft`.
    const { landsInCity, landingTransport, canLandAircraft } = (0, landing_1.default)({
        cityRegistry,
        unitRegistry,
    });
    // The routes the `goto`, `road-to` and `railroad-to` criteria find, kept for the actions their effects build
    // Every action's criteria are validated before any effect runs, so `goto` comes before
    //  `road-to` and `railroad-to`, which reuse its route.
    const routePlanner = new RoutePlanner_1.default({
        engine,
        pathFinderRegistry,
        ruleRegistry,
        strategyNoteRegistry,
    });
    // An attack or a capture only once any peace has expired; the sneak forms of each (and every covert action) break an
    //  active one.
    const { atPeace, allPeaceExpired, allAtPeace, ownerPeaceExpired, peaceWithOwner, } = (0, peace_1.default)({ cityRegistry, interactionRegistry, unitRegistry }), canEnterCity = (0, CanEnter_1.canEnterCriterion)(ruleRegistry), 
    // Whether somebody `unit`'s player is at peace with, other than the owner of the city there, has a unit on `tile`.
    hasGuests = (unit, tile) => {
        var _a;
        const owner = (_a = cityRegistry.getByTile(tile)) === null || _a === void 0 ? void 0 : _a.player();
        return unitRegistry
            .getByTile(tile)
            .map((other) => other.player())
            .some((other) => other !== unit.player() &&
            other !== owner &&
            interactionRegistry
                .getByPlayers(unit.player(), other)
                .some((interaction) => interaction instanceof Declarations_1.Peace && interaction.active()));
    }, 
    // A `NonCombatant`, a unit with no attack and one that only bombards never attack.
    attackCriteria = [
        ...(0, attack_1.attackCriteria)({ cityRegistry, unitRegistry }),
        new Criterion_1.default((unit) => (0, attacks_1.mayAttackAgain)(unit, game)),
        // Aircraft only bomb, and fight what comes to bomb.
        new Criterion_1.default((unit) => !(unit instanceof Types_1.Air)),
        // A city with nobody to defend it is taken, and those in it with it.
        new Criterion_1.default((unit, to) => cityRegistry.getByTile(to) === null ||
            !(0, capture_1.canCapture)(unit) ||
            !(0, capture_1.isUndefended)(to, unit.player(), game) ||
            hasGuests(unit, to) ||
            !canEnterCity.validate(unit, to, unit.tile())),
    ], captureCityCriteria = (0, attack_1.captureCityCriteria)({
        cityRegistry,
        ruleRegistry,
        // Those who can't defend themselves don't defend a city either.
        unitRegistry: {
            getByTile: (tile) => unitRegistry.getByTile(tile).filter((unit) => !(0, capture_1.isDefenceless)(unit)),
        },
    });
    // Nor is a city taken while anybody at peace with us has somebody there: they'd be captured without a word of war.
    captureCityCriteria.push(new Criterion_1.default((unit, to) => !hasGuests(unit, to)));
    // An army with nobody in it takes no city, and the barbarians have to beat even those who can't defend themselves.
    captureCityCriteria.push(new Criterion_1.default((unit, to) => (0, capture_1.canCapture)(unit) || unitRegistry.getByTile(to).length === 0), new Criterion_1.default((unit) => unit.attack().value() > 0));
    // A treaty partner's land (`treatyPartner`).
    const partnerOf = (unit, tile) => (0, treatyPartner_1.default)(unit, tile, interactionRegistry, tileImprovementRegistry, workedTileRegistry), 
    // Whether `tile` is a partner's land that a rule lets `unit` onto (`MayEnterLand`).
    isLetIn = (unit, tile) => {
        const partner = partnerOf(unit, tile);
        return (partner !== null && (0, mayEnterLand_1.default)({ ruleRegistry }, unit, tile, partner));
    }, 
    // `onPartnersLand` is the first of their actions' criteria: it's the cheap one that rules most tiles out (most
    //  tiles aren't worked).
    { movePartner, onPartnersLand, offPartnersLand } = (0, partners_1.default)({
        // Our own units on the tile already let another follow them without asking, but not one that was let in: a
        //  Settlers a rule lets onto a partner's land doesn't bring an army in after it, and nor do Workers, who need
        //  nobody's leave.
        unitRegistry: {
            getByTile: (tile) => unitRegistry
                .getByTile(tile)
                .filter((unit) => !(0, treatyPartner_1.isHarmless)(unit) && !isLetIn(unit, tile)),
        },
    }, 
    // One that a rule lets in breaks no treaty by walking there.
    (unit, tile) => isLetIn(unit, tile) ? null : partnerOf(unit, tile)), 
    // Whose land pillaging `tile` damages. A city stops working a tile as another player's unit gets there, so one that
    //  was let in (`MayEnterLand`), its peace unbroken, would pillage it as nobody's: it's still the land of whoever
    //  let it in, where one of their cities could work it and no one else's could.
    pillagedPartnerOf = (unit, tile) => {
        const partner = partnerOf(unit, tile), colonist = partner === null
            ? (0, structures_2.builderOn)(tile, { tileImprovements: tileImprovementRegistry })
            : null;
        // A colony or a structure is a partner's own, though the land round it is nobody's.
        if (colonist !== null &&
            colonist !== unit.player() &&
            !unit.hasTrait(NonCombatant_1.default) &&
            (0, treatyLevel_1.hasTreatyLevel)({ interactionRegistry }, unit.player(), colonist, treatyLevel_1.TreatyLevel.Peace)) {
            return colonist;
        }
        if (partner !== null ||
            (0, TileOwner_1.holderOf)(tile) !== null ||
            unit.hasTrait(NonCombatant_1.default) ||
            workedTileRegistry.getByTile(tile) !== null ||
            ruleRegistry.get(MayEnterLand_1.default).length === 0) {
            return partner;
        }
        const owners = new Set(cityRegistry
            // With borders (core-territory), a city's land is what it holds.
            .filter((city) => !city.destroyed() &&
            (0, TileOwner_1.heldBy)(city) === null &&
            city.tiles().includes(tile))
            .map((city) => city.player())), [owner] = owners;
        return owners.size === 1 &&
            owner !== unit.player() &&
            (0, treatyLevel_1.hasTreatyLevel)({ interactionRegistry }, unit.player(), owner, treatyLevel_1.TreatyLevel.Peace) &&
            (0, mayEnterLand_1.default)({ ruleRegistry }, unit, tile, owner)
            ? owner
            : null;
    }, { pillagingPartnersLand, notPillagingPartnersLand } = (0, partners_1.default)({ unitRegistry }, pillagedPartnerOf);
    const isPillageable = (0, mayBePillaged_1.default)(ruleRegistry, exports.pillageable), pillageCriteria = [
        Action_1.hasMovesLeft,
        Action_1.isCurrentTile,
        new Criterion_1.default((unit) => (0, mayPillage_1.default)(unit)),
        // An add-on's improvements too (`Pillageable`).
        new Criterion_1.default((unit, to) => tileImprovementRegistry.getByTile(to).some(isPillageable)),
        // Whoever explores walks over a partner's land unasked, so has no treaty to break there: they leave it as it is.
        new Criterion_1.default((unit, to) => {
            var _a;
            const holder = (_a = (0, TileOwner_1.holderOf)(to)) !== null && _a !== void 0 ? _a : (0, structures_2.builderOn)(to, { tileImprovements: tileImprovementRegistry });
            return (!(0, mayPillage_1.isScout)(unit) ||
                holder === null ||
                holder === unit.player() ||
                (0, enemies_1.default)(holder, unit.player(), game));
        }),
    ], 
    // Never on a city's tile.
    notInCity = new Criterion_1.default((unit, to) => cityRegistry.getByTile(to) === null), 
    // This is analogous to the original Civilization unit adjacency rules.
    // You may only move your `Unit` to the `Tile` if...
    moveCriteria = (0, move_1.default)({ cityRegistry, ruleRegistry, unitRegistry }, (0, zoneOfControl_1.default)(unitRegistry, {
        exemptMovers: [
            // ...it's not a `LandUnit` (`Air`, and `Naval` `Unit`s can ignore adjacency `Rule`s)...
            (unit, to, from) => !(0, traits_1.isA)(unit, Types_1.Land),
            // ...it ignores zones of control...
            (unit, to) => unit.hasTrait(IgnoresZoneOfControl_1.default),
        ],
        // ...there's not an enemy `Unit` adjacent to the current `Tile` and also the target `Tile`...
        exerts: (tileUnit, unit) => (0, traits_1.isA)(tileUnit, Types_1.Land) &&
            // Ignore `LandUnit`s in `Transport` on `Water`
            tileUnit.tile().terrain() instanceof Types_2.Land &&
            tileUnit.player() !== unit.player(),
        exemptMoves: [
            // ...unless you're moving to a `Tile` that already has one of your `Unit`s on...
            (unit, to, from) => unitRegistry
                .getByTile(to)
                .filter((tileUnit) => tileUnit.player() === unit.player()).length > 0,
            // ...or to, or from, one of your `City`s.
            (unit, to, from) => [from, to]
                .map((tile) => cityRegistry.getByTile(tile))
                .some((city) => city instanceof City_1.default && city.player() === unit.player()),
        ],
    }));
    // Terrain work, boarding and leaving transports, and the orders a unit is given on its own tile.
    const { fortifyCriteria, sleepCriteria, activateCriteria, disbandCriteria, noOrdersCriteria, foundCityCriteria, joinCityCriteria, setHomeCityCriteria, exploreCriteria, automateCriteria, } = (0, orders_1.default)({ cityRegistry, ruleRegistry, unitImprovementRegistry }), { embarkCriteria, disembarkCriteria, unloadCriteria } = (0, transport_1.default)({
        ruleRegistry,
        transportRegistry,
        unitRegistry,
    }), 
    // Not a land unit at sea, aboard a transport.
    notAtSea = new Criterion_1.default((unit, to, from = unit.tile()) => !(0, sleepAboard_1.isLandUnitAtSea)(unit, from));
    // From aboard a ship only the units trained for it attack.
    const canAttackFromHere = new Criterion_1.default((unit, to, from = unit.tile()) => !(0, sleepAboard_1.isLandUnitAtSea)(unit, from) || (0, abilities_1.default)(unit, 'amphibious', game));
    // Landing from a ship, whoever's land it is, but not onto another player's units or into its city: an empty one is
    //  captured, not walked into.
    const landingCriteria = [
        ...disembarkCriteria,
        new Criterion_1.default((unit, to) => unitRegistry
            .getByTile(to)
            .every((tileUnit) => tileUnit.player() === unit.player())),
        new Criterion_1.default((unit, to) => {
            const city = cityRegistry.getByTile(to);
            return city === null || city.player() === unit.player();
        }),
    ], 
    // Off onto territory a treaty partner holds (core-territory), in a game with borders. Elsewhere a landing is free,
    //  as it was, on a partner's worked and improved land too.
    trespassesOnHeld = (unit, to, from) => (0, TileOwner_1.holderOf)(to) !== null && movePartner(unit, to, from) !== null, offHeldLand = new Criterion_1.default((unit, to, from = unit.tile()) => !trespassesOnHeld(unit, to, from)), 
    // Only from sea: in port a unit aboard can walk ashore, which `sneak-move` and `abort-move` ask about already.
    ontoHeldLand = new Criterion_1.default((unit, to, from = unit.tile()) => !from.isLand() && trespassesOnHeld(unit, to, from)), sneakAshore = (unit, to, from = unit.tile()) => new Actions_1.SneakMove(from, to, unit, movePartner(unit, to, from), ruleRegistry, transportRegistry.getByUnit(unit).transport());
    // The actions in the order they are offered: a computer player takes the first it is offered, and a menu lists them
    //  so.
    const actions = (0, actionRules_1.default)('civ3-unit', [
        // Before `move`, so it's the first action for a tile an aircraft can land on: the arrow keys and the AI take the
        // first action. `move` is still offered there, so a GoTo (and the action menu) can fly over instead.
        {
            name: 'land-aircraft',
            criteria: [
                Action_1.isNeighbouringTile,
                Action_1.hasMovesLeft,
                new Criterion_1.default((unit, to) => canLandAircraft(unit, to)),
                new Criterion_1.default((unit, to) => unitRegistry
                    .getByTile(to)
                    .every((tileUnit) => tileUnit.player() === unit.player())),
                // An add-on's `CanEnter` rules can keep it off the square, as they do a move.
                (0, CanEnter_1.canEnterCriterion)(ruleRegistry),
            ],
            effect: (unit, to, from = unit.tile()) => new Actions_1.LandAircraft(from, to, unit, 
            // A city with a Carrier in it: land in the city.
            landsInCity(unit, to) ? null : landingTransport(unit, to), ruleRegistry),
        },
        {
            name: 'move',
            criteria: [...moveCriteria, offPartnersLand],
            effect: (unit, to, from = unit.tile()) => (0, unseen_1.feelingItsWay)(new Actions_1.Move(from, to, unit, ruleRegistry), game),
        },
        // Onto a treaty partner's land: break the treaty or turn back, which spends the move's cost.
        {
            name: 'sneak-move',
            criteria: [onPartnersLand, ...moveCriteria],
            effect: (unit, to, from = unit.tile()) => (0, unseen_1.feelingItsWay)(new Actions_1.SneakMove(from, to, unit, movePartner(unit, to, from), ruleRegistry), game),
        },
        {
            name: 'abort-move',
            criteria: [onPartnersLand, ...moveCriteria],
            effect: (unit, to, from = unit.tile()) => new Actions_1.AbortMove(from, to, unit, movePartner(unit, to, from), ruleRegistry),
        },
        {
            name: 'attack',
            criteria: [
                ...attackCriteria,
                canAttackFromHere,
                new Criterion_1.default((unit, to, from = unit.tile()) => (0, nationality_1.attacksUnnoticed)(unit, to, game) ||
                    allPeaceExpired.validate(unit, to, from)),
            ],
            effect: (unit, to, from = unit.tile()) => new Actions_1.Attack(from, to, unit, ruleRegistry, knownTo(unit), game.rng),
        },
        {
            name: 'stealth-attack',
            criteria: [
                ...attackCriteria,
                canAttackFromHere,
                new Criterion_1.default((unit, to, from = unit.tile()) => (0, nationality_1.attacksUnnoticed)(unit, to, game) ||
                    allPeaceExpired.validate(unit, to, from)),
                new Criterion_1.default((unit, to) => (0, stealth_1.stealthTargets)(unit, to, game).length > 0),
            ],
            effect: (unit, to, from = unit.tile()) => new StealthAttack_1.default(from, to, unit, game),
        },
        {
            name: 'sneak-attack',
            criteria: [
                ...attackCriteria,
                canAttackFromHere,
                allAtPeace,
                new Criterion_1.default((unit, to) => !(0, nationality_1.attacksUnnoticed)(unit, to, game)),
            ],
            effect: (unit, to, from = unit.tile()) => {
                const enemies = Array.from(new Set(unitRegistry
                    .getByTile(to)
                    .filter((tileUnit) => interactionRegistry
                    .getByPlayers(unit.player(), tileUnit.player())
                    .some((interaction) => interaction instanceof Declarations_1.Peace && interaction.active()))
                    .map((unit) => unit.player())));
                if (enemies.length > 1) {
                    console.warn('Multiple targets for declaring war:');
                    console.warn(enemies);
                    console.warn('core-unit/Rules/Unit/action.ts');
                }
                return new Actions_1.SneakAttack(from, to, unit, enemies[0], ruleRegistry, knownTo(unit));
            },
        },
        {
            name: 'capture-city',
            criteria: [...captureCityCriteria, ownerPeaceExpired],
            effect: (unit, to, from = unit.tile()) => {
                const city = cityRegistry.getByTile(to);
                if ((0, isBarbarian_1.default)(unit.player())) {
                    return new RansackCity_1.default(from, to, unit, city, ruleRegistry, game);
                }
                return new Actions_1.CaptureCity(from, to, unit, city, ruleRegistry);
            },
        },
        {
            name: 'sneak-capture-city',
            criteria: [...captureCityCriteria, peaceWithOwner],
            effect: (unit, to, from = unit.tile()) => {
                const city = cityRegistry.getByTile(to);
                return new Actions_1.SneakCaptureCity(from, to, unit, city, city.player(), ruleRegistry);
            },
        },
        {
            name: 'pillage',
            criteria: [...pillageCriteria, notInCity, notPillagingPartnersLand],
            effect: (unit, to, from = unit.tile()) => new (unit instanceof Units_1.ArmyUnit ? ArmyPillage_1.default : Actions_1.Pillage)(from, to, unit, ruleRegistry, tileImprovementRegistry, turn, game.pendingEffects),
        },
        // Pillaging a treaty partner's land breaks the treaty.
        {
            name: 'sneak-pillage',
            criteria: [...pillageCriteria, notInCity, pillagingPartnersLand],
            effect: (unit, to, from = unit.tile()) => new Actions_1.SneakPillage(from, to, unit, pillagedPartnerOf(unit, to), ruleRegistry, tileImprovementRegistry, turn, game.pendingEffects),
        },
        {
            name: 'fortify',
            criteria: [...fortifyCriteria],
            effect: (unit, to, from = unit.tile()) => new Actions_1.Fortify(from, to, unit, ruleRegistry, turn, unitImprovementRegistry, game.pendingEffects),
        },
        // Not a land unit `Stowed` aboard a transport, as it is asleep aboard already. One woken at sea goes back to
        //  sleep `Stowed`.
        {
            name: 'sleep',
            criteria: [
                ...sleepCriteria,
                new Criterion_1.default((unit) => !((0, traits_1.isA)(unit, Types_1.Land) && unit.busy() instanceof Stowed_1.default)),
            ],
            effect: (unit, to, from = unit.tile()) => (0, sleepAboard_1.isLandUnitAtSea)(unit, from)
                ? new sleepAboard_1.Sleep(from, to, unit, ruleRegistry, turn, unitRegistry)
                : new Actions_1.Sleep(from, to, unit, ruleRegistry, turn, unitRegistry),
        },
        // Waking a unit that's asleep, fortified or busy with a job: its `Activate` rules
        //  (`activate.ts`) decide what that does. Not cargo: a unit `Stowed` aboard a transport is woken by unloading, and
        //  an aircraft collected by a Carrier stays active while stowed, so it would be offered this beside its own orders.
        {
            name: 'activate',
            criteria: [...activateCriteria],
            effect: (unit, to, from = unit.tile()) => new Actions_1.Activate(from, to, unit, ruleRegistry),
        },
        {
            name: 'disband',
            criteria: [...disbandCriteria],
            effect: (unit, to, from = unit.tile()) => new Actions_1.Disband(from, to, unit, ruleRegistry, (0, given_1.disbandProduction)(unit, game)),
        },
        {
            name: 'no-orders',
            criteria: [...noOrdersCriteria],
            effect: (unit, to, from = unit.tile()) => new Actions_1.NoOrders(from, to, unit, ruleRegistry),
        },
        {
            name: 'found-city',
            criteria: [...foundCityCriteria],
            effect: (unit, to, from = unit.tile()) => new Actions_1.FoundCity(from, to, unit, cityNameRegistry, ruleRegistry, workedTileRegistry),
        },
        // On one of its player's cities, where `found-city` is not offered, so the two can share a key. The size limit is
        // a `CanJoinCity` rule (`canJoinCity.ts`).
        {
            name: 'join-city',
            criteria: [...joinCityCriteria],
            effect: (unit, to, from = unit.tile()) => new Actions_1.JoinCity(from, to, unit, (0, joinableCity_1.joinableCity)(unit, from, cityRegistry, ruleRegistry), ruleRegistry, cityGrowthRegistry),
        },
        // The improvements a unit builds, each with the action that builds it and what else it needs.
        ...[
            [
                TileImprovements_1.Irrigation,
                Actions_1.BuildIrrigation,
                new Criterion_1.default((unit, to) => (0, hasWater_1.default)(to, unit.player(), {
                    cities: cityRegistry,
                    playerResearch: playerResearchRegistry,
                    terrainFeatures: terrainFeatureRegistry,
                    tileImprovements: tileImprovementRegistry,
                })),
            ],
            [TileImprovements_1.Mine, Actions_1.BuildMine],
            [TileImprovements_1.Road, Actions_1.BuildRoad],
            [
                TileImprovements_1.Railroad,
                Actions_1.BuildRailroad,
                (0, worker_1.requiresImprovement)({ tileImprovementRegistry }, TileImprovements_1.Road),
            ],
            // Never on a city's tile.
            [
                TileImprovements_1.Fortress,
                Actions_1.BuildFortress,
                new Criterion_1.default((unit, to) => !(0, domain_1.tileHasCity)(to, cityRegistry)),
            ],
            [
                TileImprovements_1.Barricade,
                Actions_1.BuildBarricade,
                (0, worker_1.requiresImprovement)({ tileImprovementRegistry }, TileImprovements_1.Fortress),
            ],
        ].map(([Improvement, ActionType, ...extra]) => ({
            improvement: Improvement,
            // On a city's tile, only if no `BuildOnCitySquare` rule refuses it.
            extra: [
                ...extra,
                new Criterion_1.default((unit, to) => !(0, domain_1.tileHasCity)(to, cityRegistry) ||
                    ruleRegistry
                        .process(BuildOnCitySquare_1.default, to, Improvement, unit.player())
                        .every((allowed) => allowed)),
                // Nothing is built beside a structure that couldn't have been put up beside it.
                new Criterion_1.default((unit, to) => (0, structures_1.standsBeside)(to, Improvement, {
                    tileImprovements: tileImprovementRegistry,
                })),
            ],
            effect: (unit, to, from = unit.tile()) => new ActionType(from, to, unit, ruleRegistry, turn, game.pendingEffects),
        })),
        // A Crusader builds Fortresses, and does no other work.
        {
            name: 'crusader-fortress',
            criteria: [
                new Criterion_1.default((unit) => unit instanceof Units_2.Crusader),
                Action_1.hasMovesLeft,
                Action_1.isCurrentTile,
                new Criterion_1.default((unit, to) => ruleRegistry
                    .get(Available_1.default)
                    .some((rule) => rule.validate(to, TileImprovements_1.Fortress, unit.player()))),
                (0, CanImprove_1.canImproveCriterion)(TileImprovements_1.Fortress, ruleRegistry),
                new Criterion_1.default((unit, to) => !(0, domain_1.tileHasCity)(to, cityRegistry) &&
                    (0, structures_1.standsBeside)(to, TileImprovements_1.Fortress, {
                        tileImprovements: tileImprovementRegistry,
                    })),
            ],
            effect: (unit, to, from = unit.tile()) => new Actions_1.BuildFortress(from, to, unit, ruleRegistry, turn, game.pendingEffects),
        },
        // The terrain each conversion changes.
        ...exports.terrainConversions.map(([ActionType, ...terrains]) => ({
            conversion: ActionType,
            terrains,
            extra: ActionType === Actions_1.PlantForest
                ? [
                    new Criterion_1.default((unit) => playerResearchRegistry
                        .getByPlayer(unit.player())
                        .completed(Advances_1.Engineering)),
                ]
                : [],
            effect: (unit, to, from = unit.tile()) => new ActionType(from, to, unit, ruleRegistry, terrainFeatureRegistry, turn, game.pendingEffects),
        })),
        {
            name: 'clean-pollution',
            criteria: (0, worker_1.cleanPollution)({ tileImprovementRegistry }, TileImprovements_1.Pollution),
            effect: (unit, to, from = unit.tile()) => new Actions_1.CleanPollution(from, to, unit, ruleRegistry, tileImprovementRegistry, turn, game.pendingEffects),
        },
        {
            name: 'embark',
            criteria: [
                ...embarkCriteria,
                // Nobody boards a ship in waters they may not enter themselves, unless they are on that land already.
                new Criterion_1.default((unit, to, from = unit.tile()) => partnerOf(unit, to) === null ||
                    isLetIn(unit, to) ||
                    partnerOf(unit, from) === partnerOf(unit, to)),
            ],
            effect: (unit, to, from = unit.tile()) => {
                const [transport] = unitRegistry
                    .getByTile(to)
                    .filter((tileUnit) => tileUnit instanceof Types_1.NavalTransport)
                    .filter((tileUnit) => tileUnit.hasCapacity() &&
                    tileUnit.canStow(unit));
                return new Actions_1.Embark(from, to, unit, transport, ruleRegistry);
            },
        },
        // `transportRegistry.hasUnit` first, as in `movementCost.ts`: it's asked of every tile beside every unit the AI
        //  considers moving. An aircraft takes off with a plain `Move` instead (`moved/take-off` unloads it), because
        //  `Disembark` ends the unit's turn, and an aircraft that has just taken off needs its moves. `moved/take-off`
        //  also unloads a unit that walks off a ship in a city with a `Move`.
        {
            name: 'disembark',
            criteria: [...landingCriteria, offHeldLand],
            effect: (unit, to, from = unit.tile()) => {
                const transport = transportRegistry.getByUnit(unit).transport();
                return new Actions_1.Disembark(from, to, unit, transport, ruleRegistry);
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
            effect: (unit, to, from = unit.tile()) => new Actions_1.AbortMove(from, to, unit, movePartner(unit, to, from), ruleRegistry),
        },
        {
            name: 'unload',
            criteria: [...unloadCriteria],
            effect: (unit, to, from = unit.tile()) => new Actions_1.Unload(from, to, unit, ruleRegistry),
        },
        // Before `road-to` and `railroad-to`, which reuse the route it finds. The `GoTo` follows the route that was found
        //  to offer it, rather than searching for it again when it's performed.
        {
            name: 'goto',
            criteria: [
                Action_1.hasMovesLeft,
                new Criterion_1.default((unit, to, from) => to !== from && !to.isNeighbourOf(from)),
                routePlanner.goTo(),
            ],
            effect: routePlanner.goToEffect(Actions_1.GoTo),
        },
        // Road to and Railroad to: a worker goes to a distant square, building on each
        //  square of the way where it's offered the build. Which of them a unit may be given is `routeOrders`'s.
        ...[
            [Actions_1.RoadTo, 'road-to'],
            [Actions_1.RailroadTo, 'railroad-to'],
        ].map(([RouteAction, name]) => ({
            name,
            criteria: [
                Action_1.hasMovesLeft,
                new Criterion_1.default((unit, to, from) => to !== from && !to.isNeighbourOf(from)),
                new Criterion_1.default((unit) => (0, routeOrders_1.default)(unit, playerResearchRegistry).includes(RouteAction)),
                routePlanner.route(),
            ],
            effect: routePlanner.routeEffect(RouteAction),
        })),
        {
            name: 'set-home-city',
            criteria: [...setHomeCityCriteria],
            effect: (unit, to, from) => new Actions_1.SetHomeCity(from, to, unit, ruleRegistry, cityRegistry),
        },
        // Standing orders, run by the game's strategies (`base-strategy-explore`, `base-strategy-terrain-work`). Offered
        //  whether or not the game has the strategy: without it, the order hands the unit straight back.
        {
            name: 'explore',
            // Land units that fight, and ships, but no land unit aboard one.
            criteria: [...exploreCriteria, notAtSea],
            effect: (unit, to, from = unit.tile()) => new Actions_1.Explore(from, to, unit, ruleRegistry, strategyRegistry, strategyNoteRegistry, { pathFinderRegistry, unitRegistry: knownTo(unit) }),
        },
        {
            name: 'automate',
            // Nor at sea, aboard a transport, as `explore`: it has no work to do from there.
            criteria: [...automateCriteria, notAtSea],
            effect: (unit, to, from = unit.tile()) => new Actions_1.Automate(from, to, unit, ruleRegistry, strategyRegistry, strategyNoteRegistry, { pathFinderRegistry, unitRegistry: knownTo(unit) }),
        },
    ].map(asking), {
        ruleRegistry,
        cityRegistry,
        unitRegistry,
    });
    return [
        // The conversions' rules, made by `actionRules`, which takes no description: each as its own rule that says what it
        //  does, in the same place.
        ...actions.map((rule) => {
            const conversion = exports.terrainConversions.find(([ActionType]) => rule.id() === (0, actionRules_1.actionId)('civ3-unit', `terrain/${ActionType.name}`));
            return conversion === undefined
                ? rule
                : (0, describedRule_1.default)(rule, (0, exports.terrainConversionDescription)(conversion));
        }),
    ];
};
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=action.js.map