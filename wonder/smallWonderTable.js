"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.smallWonderTable = void 0;
const Advances_1 = require("../science/Advances");
const TerrainFeatures_1 = require("../world/TerrainFeatures");
const CityImprovements_1 = require("../city-improvement/CityImprovements");
const SmallWonders_1 = require("./SmallWonders");
const Governments_1 = require("../government/Governments");
/** Every small Wonder, in the order the rules list them. */
exports.smallWonderTable = [
    {
        building: SmallWonders_1.HeroicEpic,
        cost: 200,
        culture: 4,
        needsVictoriousArmy: true,
        moreLeaders: true,
        traits: ['religious', 'seafaring'],
    },
    {
        building: SmallWonders_1.IronWorks,
        cost: 300,
        culture: 2,
        resources: [TerrainFeatures_1.Iron, TerrainFeatures_1.Coal],
        resourcesInRadius: true,
        shieldPercent: 100,
        pollution: 4,
    },
    {
        building: SmallWonders_1.ForbiddenPalace,
        cost: 200,
        culture: 2,
        needsManyCities: true,
        centre: true,
        traits: ['religious'],
    },
    {
        building: SmallWonders_1.MilitaryAcademy,
        cost: 400,
        culture: 1,
        advance: Advances_1.MilitaryTradition,
        needsVictoriousArmy: true,
        makesArmies: true,
        traits: ['militaristic'],
    },
    {
        building: SmallWonders_1.Pentagon,
        cost: 400,
        culture: 1,
        armiesNeeded: 3,
        largerArmies: true,
        traits: ['militaristic'],
    },
    {
        building: SmallWonders_1.WallStreet,
        cost: 300,
        culture: 2,
        needs: [[CityImprovements_1.StockExchange, 5]],
        treasuryPercent: 5,
    },
    {
        building: SmallWonders_1.ApolloProgramme,
        cost: 500,
        culture: 2,
        advance: Advances_1.SpaceFlight,
        resources: [TerrainFeatures_1.Aluminium],
        spaceship: true,
        traits: ['scientific'],
    },
    {
        building: SmallWonders_1.StrategicMissileDefence,
        cost: 500,
        culture: 1,
        advance: Advances_1.IntegratedDefense,
        needs: [[CityImprovements_1.SamMissileBattery, 5]],
        missileDefencePercent: 75,
        traits: ['militaristic'],
    },
    {
        building: SmallWonders_1.IntelligenceAgency,
        cost: 400,
        culture: 1,
        advance: Advances_1.Espionage,
        spies: true,
        traits: ['militaristic', 'scientific'],
    },
    {
        building: SmallWonders_1.BattlefieldMedicine,
        cost: 500,
        culture: 1,
        needs: [[CityImprovements_1.Hospital, 5]],
        healsInEnemyLand: true,
        traits: ['militaristic'],
    },
    {
        building: SmallWonders_1.SecretPoliceHq,
        cost: 200,
        advance: Advances_1.Espionage,
        government: Governments_1.Communism,
        needsManyCities: true,
        centre: true,
    },
];
exports.default = exports.smallWonderTable;
//# sourceMappingURL=smallWonderTable.js.map