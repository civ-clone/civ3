import {
  Espionage,
  IntegratedDefense,
  MilitaryTradition,
  SpaceFlight,
} from '../science/Advances';
import { Aluminium, Coal, Iron } from '../world/TerrainFeatures';
import {
  Hospital,
  SamMissileBattery,
  StockExchange,
} from '../city-improvement/CityImprovements';
import {
  ApolloProgramme,
  BattlefieldMedicine,
  ForbiddenPalace,
  HeroicEpic,
  IntelligenceAgency,
  IronWorks,
  MilitaryAcademy,
  Pentagon,
  SecretPoliceHq,
  StrategicMissileDefence,
  WallStreet,
} from './SmallWonders';
import BuildingEntry from '../city-improvement/BuildingEntry';
import { Communism } from '../government/Governments';

/** Every small Wonder, in the order the rules list them. */
export const smallWonderTable: BuildingEntry[] = [
  {
    building: HeroicEpic,
    cost: 200,
    culture: 4,
    needsVictoriousArmy: true,
    moreLeaders: true,
    traits: ['religious', 'seafaring'],
  },
  {
    building: IronWorks,
    cost: 300,
    culture: 2,
    resources: [Iron, Coal],
    resourcesInRadius: true,
    shieldPercent: 100,
    pollution: 4,
  },
  {
    building: ForbiddenPalace,
    cost: 200,
    culture: 2,
    needsManyCities: true,
    centre: true,
    traits: ['religious'],
  },
  {
    building: MilitaryAcademy,
    cost: 400,
    culture: 1,
    advance: MilitaryTradition,
    needsVictoriousArmy: true,
    makesArmies: true,
    traits: ['militaristic'],
  },
  {
    building: Pentagon,
    cost: 400,
    culture: 1,
    armiesNeeded: 3,
    largerArmies: true,
    traits: ['militaristic'],
  },
  {
    building: WallStreet,
    cost: 300,
    culture: 2,
    needs: [[StockExchange, 5]],
    treasuryPercent: 5,
  },
  {
    building: ApolloProgramme,
    cost: 500,
    culture: 2,
    advance: SpaceFlight,
    resources: [Aluminium],
    spaceship: true,
    traits: ['scientific'],
  },
  {
    building: StrategicMissileDefence,
    cost: 500,
    culture: 1,
    advance: IntegratedDefense,
    needs: [[SamMissileBattery, 5]],
    missileDefencePercent: 75,
    traits: ['militaristic'],
  },
  {
    building: IntelligenceAgency,
    cost: 400,
    culture: 1,
    advance: Espionage,
    spies: true,
    traits: ['militaristic', 'scientific'],
  },
  {
    building: BattlefieldMedicine,
    cost: 500,
    culture: 1,
    needs: [[Hospital, 5]],
    healsInEnemyLand: true,
    traits: ['militaristic'],
  },
  {
    building: SecretPoliceHq,
    cost: 200,
    advance: Espionage,
    government: Communism,
    needsManyCities: true,
    centre: true,
  },
];

export default smallWonderTable;
