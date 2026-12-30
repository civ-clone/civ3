import {
  AncientCavalry,
  AnsarWarrior,
  Archer,
  ArmyUnit,
  Artillery,
  Battleship,
  Berserk,
  Bomber,
  Bowman,
  Cannon,
  Caravel,
  Carrack,
  Carrier,
  Catapult,
  Cavalry,
  Chariot,
  ChasquiScout,
  Conquistador,
  Cossack,
  CruiseMissile,
  Cruiser,
  Crusader,
  Curragh,
  Destroyer,
  Dromon,
  EnkiduWarrior,
  Explorer,
  F15,
  Fighter,
  Flak,
  Frigate,
  Galleon,
  Galley,
  GallicSwordsman,
  Guerrilla,
  Helicopter,
  Hoplite,
  Horseman,
  Hwacha,
  Immortals,
  Impi,
  Infantry,
  Ironclad,
  JaguarWarrior,
  JavelinThrower,
  JetFighter,
  Keshik,
  Knight,
  Legionary,
  Longbowman,
  ManOWar,
  Marine,
  MechanizedInfantry,
  MedievalInfantry,
  MissileCruiser,
  MobileSam,
  ModernArmor,
  ModernParatrooper,
  MountedWarrior,
  Musketeer,
  Musketman,
  Nuclear,
  NuclearSubmarine,
  NumidianMercenary,
  Panzer,
  Paratrooper,
  Pikeman,
  Privateer,
  RadarArtillery,
  Rider,
  Rifleman,
  Samurai,
  Scout,
  Settlers,
  Sipahi,
  Spearman,
  StealthBomber,
  StealthFighter,
  Submarine,
  SwissMercenary,
  Swordman,
  TacticalNuclear,
  Tank,
  ThreeManChariot,
  TowInfantry,
  Transport,
  Trebuchet,
  WarChariot,
  WarElephant,
  Warrior,
  Workers,
} from './Units';
import {
  AdvancedFlight,
  Alphabet,
  AmphibiousWarfare,
  Astronomy,
  BronzeWorking,
  Chivalry,
  Combustion,
  Computers,
  Engineering,
  Feudalism,
  Fission,
  Flight,
  Gunpowder,
  HorsebackRiding,
  Invention,
  IronWorking,
  Ironclads,
  Magnetism,
  MapMaking,
  MassProduction,
  Mathematics,
  Metallurgy,
  MilitaryTradition,
  MotorizedTransportation,
  Nationalism,
  ReplaceableParts,
  Robotics,
  Rocketry,
  Satellites,
  SpaceFlight,
  Stealth,
  SyntheticFibers,
  TheWheel,
  WarriorCode,
} from '../science/Advances';
import {
  Aluminium,
  Coal,
  Horse,
  Iron,
  Oil,
  Rubber,
  Saltpeter,
  Uranium,
} from '../world/TerrainFeatures';
import {
  American,
  Arabian,
  Aztec,
  Babylonian,
  Byzantine,
  Carthaginian,
  Celtic,
  Chinese,
  Dutch,
  Egyptian,
  English,
  French,
  German,
  Greek,
  Hittite,
  Inca,
  Indian,
  Iroquois,
  Japanese,
  Korean,
  Mayan,
  Mongol,
  Ottoman,
  Persian,
  Portuguese,
  Roman,
  Russian,
  Spanish,
  Sumerian,
  Viking,
  Zulu,
} from '../civilization/Civilizations';
import Advance from '@civ-clone/core-science/Advance';
import Civilization from '@civ-clone/core-civilization/Civilization';
import TerrainFeature from '@civ-clone/core-terrain-feature/TerrainFeature';
import Unit from '@civ-clone/core-unit/Unit';

/** What a unit can do beyond moving, attacking and defending. */
export type UnitAbility =
  | 'blitz'
  | 'controlsZone'
  | 'allTerrainAsRoad'
  | 'amphibious'
  | 'wheeled'
  | 'radar'
  | 'hiddenNationality'
  | 'enslaves'
  | 'stealthAttack'
  | 'lethalToLand'
  | 'lethalToSea'
  | 'sinksInSea'
  | 'sinksInOcean'
  | 'draftable'
  | 'detectsInvisible';

/** How a unit bombards: `rate` shots, each at `strength`, at up to `range` tiles, and 0 only in defence of its own tile. */
export type Bombard = { strength: number; range: number; rate: number };

/** A unit as the rules list it. */
export interface UnitEntry {
  unit: typeof Unit;
  /** The shields it costs. */
  cost: number;
  attack: number;
  defence: number;
  movement: number;
  /** The advance, and the resources a city must be joined to, to build it. */
  advance?: typeof Advance;
  resources?: (typeof TerrainFeature)[];
  /** What a city can upgrade it to. */
  upgradesTo?: typeof Unit;
  /** The only civilization that builds it, and what it builds it in place of. */
  civilization?: typeof Civilization;
  replaces?: (typeof Unit)[];
  bombard?: Bombard;
  /** How many units it carries. */
  carries?: number;
  /** Its strength against aircraft. */
  airDefence?: number;
  /** How far, in tiles, it flies on a mission. */
  operationalRange?: number;
  /** Hit points beyond those of its rank. */
  extraHitPoints?: number;
  /** How many citizens it takes from the city that builds it. */
  population?: number;
  /** Whether it can't be built, only made by a Wonder. */
  madeByWonder?: boolean;
  abilities?: UnitAbility[];
}

/** Every unit, in the order the game lists them, then those of one civilization, then the two that Wonders make. */
export const unitTable: UnitEntry[] = [
  { unit: Settlers, cost: 30, attack: 0, defence: 0, movement: 1, population: 2 },
  { unit: Workers, cost: 10, attack: 0, defence: 0, movement: 1, population: 1 },
  { unit: Scout, cost: 10, attack: 0, defence: 0, movement: 2, upgradesTo: Explorer },
  { unit: Explorer, cost: 20, attack: 0, defence: 0, movement: 2, advance: Astronomy, abilities: ['allTerrainAsRoad'] },
  { unit: Marine, cost: 120, attack: 12, defence: 6, movement: 1, advance: AmphibiousWarfare, resources: [Rubber], abilities: ['amphibious'] },
  { unit: ModernParatrooper, cost: 110, attack: 6, defence: 11, movement: 1, advance: SyntheticFibers, resources: [Oil, Rubber], operationalRange: 8, abilities: ['controlsZone'] },
  { unit: Warrior, cost: 10, attack: 1, defence: 1, movement: 1, upgradesTo: Swordman },
  { unit: Archer, cost: 20, attack: 2, defence: 1, movement: 1, advance: WarriorCode, upgradesTo: Longbowman, bombard: { strength: 1, range: 0, rate: 1 } },
  { unit: Spearman, cost: 20, attack: 1, defence: 2, movement: 1, advance: BronzeWorking, upgradesTo: Pikeman, abilities: ['draftable'] },
  { unit: Swordman, cost: 30, attack: 3, defence: 2, movement: 1, advance: IronWorking, resources: [Iron], upgradesTo: MedievalInfantry },
  { unit: Chariot, cost: 20, attack: 1, defence: 1, movement: 2, advance: TheWheel, resources: [Horse], upgradesTo: Horseman, abilities: ['wheeled'] },
  { unit: Horseman, cost: 30, attack: 2, defence: 1, movement: 2, advance: HorsebackRiding, resources: [Horse], upgradesTo: Knight },
  { unit: Pikeman, cost: 30, attack: 1, defence: 3, movement: 1, advance: Feudalism, resources: [Iron], upgradesTo: Musketman, abilities: ['draftable'] },
  { unit: Longbowman, cost: 40, attack: 4, defence: 1, movement: 1, advance: Invention, upgradesTo: Guerrilla, bombard: { strength: 2, range: 0, rate: 1 } },
  { unit: Musketman, cost: 60, attack: 2, defence: 4, movement: 1, advance: Gunpowder, resources: [Saltpeter], upgradesTo: Rifleman, abilities: ['draftable'] },
  { unit: Knight, cost: 70, attack: 4, defence: 3, movement: 2, advance: Chivalry, resources: [Horse, Iron], upgradesTo: Cavalry },
  { unit: Rifleman, cost: 80, attack: 4, defence: 6, movement: 1, advance: Nationalism, upgradesTo: Infantry, abilities: ['draftable'] },
  { unit: Cavalry, cost: 80, attack: 6, defence: 3, movement: 3, advance: MilitaryTradition, resources: [Horse, Saltpeter], abilities: ['controlsZone'] },
  { unit: Infantry, cost: 90, attack: 6, defence: 10, movement: 1, advance: ReplaceableParts, resources: [Rubber], upgradesTo: MechanizedInfantry, abilities: ['draftable'] },
  { unit: Tank, cost: 100, attack: 16, defence: 8, movement: 2, advance: MotorizedTransportation, resources: [Oil, Rubber], upgradesTo: ModernArmor, abilities: ['blitz', 'controlsZone'] },
  { unit: MechanizedInfantry, cost: 110, attack: 12, defence: 18, movement: 2, advance: Computers, resources: [Oil, Rubber], abilities: ['controlsZone', 'draftable'] },
  { unit: ModernArmor, cost: 120, attack: 24, defence: 16, movement: 3, advance: SyntheticFibers, resources: [Oil, Rubber, Aluminium], abilities: ['blitz', 'controlsZone'] },
  { unit: Catapult, cost: 20, attack: 0, defence: 0, movement: 1, advance: Mathematics, upgradesTo: Trebuchet, bombard: { strength: 4, range: 1, rate: 1 }, abilities: ['wheeled'] },
  { unit: Cannon, cost: 40, attack: 0, defence: 0, movement: 1, advance: Metallurgy, resources: [Iron, Saltpeter], upgradesTo: Artillery, bombard: { strength: 8, range: 1, rate: 1 }, abilities: ['wheeled'] },
  { unit: Artillery, cost: 80, attack: 0, defence: 0, movement: 1, advance: ReplaceableParts, upgradesTo: RadarArtillery, bombard: { strength: 12, range: 2, rate: 2 } },
  { unit: RadarArtillery, cost: 120, attack: 0, defence: 0, movement: 2, advance: Robotics, resources: [Aluminium], bombard: { strength: 16, range: 2, rate: 3 }, abilities: ['controlsZone', 'radar'] },
  { unit: CruiseMissile, cost: 60, attack: 0, defence: 0, movement: 1, advance: Rocketry, resources: [Aluminium], bombard: { strength: 16, range: 4, rate: 3 }, abilities: ['lethalToLand', 'lethalToSea'] },
  { unit: TacticalNuclear, cost: 300, attack: 0, defence: 0, movement: 1, advance: SpaceFlight, resources: [Aluminium, Uranium] },
  { unit: Nuclear, cost: 500, attack: 0, defence: 0, movement: 1, advance: Satellites, resources: [Aluminium, Uranium] },
  { unit: Galley, cost: 30, attack: 1, defence: 1, movement: 3, advance: MapMaking, upgradesTo: Caravel, carries: 2, abilities: ['sinksInSea', 'sinksInOcean'] },
  { unit: Caravel, cost: 40, attack: 1, defence: 2, movement: 4, advance: Astronomy, upgradesTo: Galleon, carries: 3, abilities: ['sinksInOcean'] },
  { unit: Frigate, cost: 60, attack: 2, defence: 2, movement: 5, advance: Magnetism, resources: [Iron, Saltpeter], bombard: { strength: 3, range: 1, rate: 2 } },
  { unit: Galleon, cost: 50, attack: 1, defence: 2, movement: 4, advance: Magnetism, upgradesTo: Transport, carries: 4 },
  { unit: Ironclad, cost: 90, attack: 5, defence: 6, movement: 3, advance: Ironclads, resources: [Iron, Coal], upgradesTo: Destroyer, bombard: { strength: 6, range: 1, rate: 2 } },
  { unit: Transport, cost: 100, attack: 1, defence: 2, movement: 6, advance: Combustion, resources: [Oil], carries: 6 },
  { unit: Carrier, cost: 180, attack: 1, defence: 8, movement: 7, advance: MassProduction, resources: [Oil], carries: 4, airDefence: 1, abilities: ['radar'] },
  { unit: Submarine, cost: 100, attack: 8, defence: 4, movement: 4, advance: MassProduction, resources: [Oil], abilities: ['stealthAttack', 'detectsInvisible'] },
  { unit: Destroyer, cost: 120, attack: 12, defence: 8, movement: 8, advance: Combustion, resources: [Oil], bombard: { strength: 6, range: 1, rate: 2 }, airDefence: 1, abilities: ['detectsInvisible'] },
  { unit: Battleship, cost: 200, attack: 18, defence: 12, movement: 5, advance: MassProduction, resources: [Oil], bombard: { strength: 8, range: 2, rate: 2 }, airDefence: 2 },
  { unit: MissileCruiser, cost: 160, attack: 15, defence: 10, movement: 7, advance: Robotics, resources: [Aluminium, Uranium], bombard: { strength: 6, range: 2, rate: 2 }, airDefence: 3, abilities: ['controlsZone', 'radar', 'detectsInvisible'] },
  { unit: NuclearSubmarine, cost: 140, attack: 8, defence: 4, movement: 5, advance: Fission, resources: [Uranium], carries: 1, abilities: ['stealthAttack', 'detectsInvisible'] },
  { unit: Fighter, cost: 80, attack: 4, defence: 2, movement: 1, advance: Flight, resources: [Oil], upgradesTo: JetFighter, bombard: { strength: 3, range: 0, rate: 1 }, operationalRange: 6, abilities: ['lethalToSea'] },
  { unit: Bomber, cost: 100, attack: 0, defence: 2, movement: 1, advance: Flight, resources: [Oil], bombard: { strength: 12, range: 0, rate: 3 }, operationalRange: 10, abilities: ['lethalToLand', 'lethalToSea'] },
  { unit: Helicopter, cost: 100, attack: 0, defence: 2, movement: 1, advance: AdvancedFlight, resources: [Oil, Rubber], carries: 3, operationalRange: 6 },
  { unit: JetFighter, cost: 100, attack: 8, defence: 4, movement: 1, advance: Rocketry, resources: [Oil, Aluminium], bombard: { strength: 3, range: 0, rate: 1 }, operationalRange: 9, abilities: ['lethalToSea'] },
  { unit: StealthFighter, cost: 120, attack: 8, defence: 6, movement: 1, advance: Stealth, resources: [Oil, Aluminium], bombard: { strength: 6, range: 0, rate: 2 }, operationalRange: 12, abilities: ['stealthAttack', 'lethalToLand', 'lethalToSea'] },
  { unit: StealthBomber, cost: 240, attack: 0, defence: 5, movement: 1, advance: Stealth, resources: [Oil, Aluminium], bombard: { strength: 18, range: 0, rate: 3 }, operationalRange: 16, abilities: ['stealthAttack', 'lethalToLand', 'lethalToSea'] },
  { unit: ArmyUnit, cost: 400, attack: 0, defence: 0, movement: 1, carries: 3, abilities: ['blitz', 'controlsZone', 'radar'] },
  { unit: Privateer, cost: 50, attack: 2, defence: 1, movement: 5, advance: Magnetism, resources: [Iron, Saltpeter], bombard: { strength: 3, range: 0, rate: 0 }, abilities: ['hiddenNationality', 'enslaves'] },
  { unit: MedievalInfantry, cost: 40, attack: 4, defence: 2, movement: 1, advance: Feudalism, resources: [Iron], upgradesTo: Guerrilla, abilities: ['draftable'] },
  { unit: Guerrilla, cost: 90, attack: 6, defence: 6, movement: 1, advance: ReplaceableParts, upgradesTo: TowInfantry, bombard: { strength: 3, range: 0, rate: 1 }, abilities: ['draftable'] },
  { unit: Trebuchet, cost: 30, attack: 0, defence: 0, movement: 1, advance: Engineering, upgradesTo: Cannon, bombard: { strength: 6, range: 1, rate: 1 }, abilities: ['wheeled'] },
  { unit: Cruiser, cost: 160, attack: 15, defence: 10, movement: 6, advance: Combustion, resources: [Oil], upgradesTo: MissileCruiser, bombard: { strength: 7, range: 1, rate: 2 }, airDefence: 1, abilities: ['radar'] },
  { unit: Curragh, cost: 15, attack: 1, defence: 1, movement: 2, advance: Alphabet, upgradesTo: Galley, abilities: ['sinksInSea', 'sinksInOcean'] },
  { unit: Paratrooper, cost: 90, attack: 4, defence: 9, movement: 1, advance: AdvancedFlight, resources: [Oil, Rubber], upgradesTo: ModernParatrooper, operationalRange: 6, abilities: ['controlsZone'] },
  { unit: TowInfantry, cost: 120, attack: 12, defence: 14, movement: 1, advance: Rocketry, bombard: { strength: 6, range: 0, rate: 1 }, abilities: ['draftable'] },
  { unit: Flak, cost: 70, attack: 1, defence: 6, movement: 1, advance: Flight, upgradesTo: MobileSam, airDefence: 2 },
  { unit: MobileSam, cost: 100, attack: 1, defence: 6, movement: 2, advance: Rocketry, airDefence: 4 },
  { unit: JaguarWarrior, cost: 15, attack: 1, defence: 1, movement: 2, advance: WarriorCode, upgradesTo: Swordman, civilization: Aztec, replaces: [Warrior] },
  { unit: Bowman, cost: 20, attack: 2, defence: 2, movement: 1, advance: WarriorCode, upgradesTo: Longbowman, civilization: Babylonian, replaces: [Archer], bombard: { strength: 1, range: 0, rate: 1 } },
  { unit: Hoplite, cost: 20, attack: 1, defence: 3, movement: 1, advance: BronzeWorking, upgradesTo: Musketman, civilization: Greek, replaces: [Pikeman, Spearman] },
  { unit: Impi, cost: 20, attack: 1, defence: 2, movement: 2, advance: BronzeWorking, upgradesTo: Musketman, civilization: Zulu, replaces: [Spearman] },
  { unit: Legionary, cost: 30, attack: 3, defence: 3, movement: 1, advance: IronWorking, resources: [Iron], upgradesTo: Immortals, civilization: Roman, replaces: [Swordman] },
  { unit: Immortals, cost: 30, attack: 4, defence: 2, movement: 1, advance: IronWorking, resources: [Iron], upgradesTo: MedievalInfantry, civilization: Persian, replaces: [MedievalInfantry, Swordman] },
  { unit: WarChariot, cost: 20, attack: 2, defence: 1, movement: 2, advance: TheWheel, resources: [Horse], upgradesTo: Knight, civilization: Egyptian, replaces: [Chariot], abilities: ['wheeled'] },
  { unit: Rider, cost: 70, attack: 4, defence: 3, movement: 3, advance: Chivalry, resources: [Horse, Iron], upgradesTo: Samurai, civilization: Chinese, replaces: [Knight] },
  { unit: MountedWarrior, cost: 30, attack: 3, defence: 1, movement: 2, advance: HorsebackRiding, resources: [Horse], upgradesTo: ThreeManChariot, civilization: Iroquois, replaces: [Horseman] },
  { unit: Musketeer, cost: 60, attack: 2, defence: 5, movement: 1, advance: Gunpowder, resources: [Saltpeter], upgradesTo: Rifleman, civilization: French, replaces: [Musketman], bombard: { strength: 2, range: 0, rate: 1 } },
  { unit: Samurai, cost: 70, attack: 4, defence: 4, movement: 2, advance: Chivalry, resources: [Iron], upgradesTo: WarElephant, civilization: Japanese, replaces: [Knight] },
  { unit: WarElephant, cost: 70, attack: 4, defence: 3, movement: 2, advance: Chivalry, upgradesTo: Cavalry, civilization: Indian, replaces: [Knight], extraHitPoints: 1 },
  { unit: Cossack, cost: 90, attack: 6, defence: 3, movement: 3, advance: MilitaryTradition, resources: [Horse, Saltpeter], civilization: Russian, replaces: [Cavalry], abilities: ['blitz', 'controlsZone'] },
  { unit: Panzer, cost: 100, attack: 16, defence: 8, movement: 3, advance: MotorizedTransportation, resources: [Oil, Rubber], upgradesTo: ModernArmor, civilization: German, replaces: [Tank], abilities: ['blitz', 'controlsZone'] },
  { unit: ManOWar, cost: 65, attack: 4, defence: 2, movement: 5, advance: Magnetism, resources: [Iron, Saltpeter], civilization: English, replaces: [Frigate], bombard: { strength: 4, range: 1, rate: 2 }, abilities: ['enslaves'] },
  { unit: F15, cost: 100, attack: 8, defence: 4, movement: 1, advance: Rocketry, resources: [Oil, Aluminium], civilization: American, replaces: [JetFighter], bombard: { strength: 6, range: 0, rate: 2 }, operationalRange: 9, abilities: ['stealthAttack', 'lethalToLand', 'lethalToSea'] },
  { unit: Keshik, cost: 60, attack: 4, defence: 2, movement: 2, advance: Chivalry, resources: [Horse], upgradesTo: AnsarWarrior, civilization: Mongol, replaces: [Knight], abilities: ['controlsZone'] },
  { unit: Conquistador, cost: 70, attack: 3, defence: 2, movement: 2, advance: Astronomy, resources: [Horse], upgradesTo: Explorer, civilization: Spanish, replaces: [Explorer], abilities: ['controlsZone', 'allTerrainAsRoad'] },
  { unit: Berserk, cost: 70, attack: 6, defence: 2, movement: 1, advance: Invention, upgradesTo: Longbowman, civilization: Viking, replaces: [Longbowman], abilities: ['amphibious'] },
  { unit: Sipahi, cost: 100, attack: 8, defence: 3, movement: 3, advance: MilitaryTradition, resources: [Horse, Saltpeter], upgradesTo: Cossack, civilization: Ottoman, replaces: [Cavalry], abilities: ['controlsZone'] },
  { unit: GallicSwordsman, cost: 40, attack: 3, defence: 2, movement: 2, advance: IronWorking, resources: [Iron], upgradesTo: Legionary, civilization: Celtic, replaces: [Swordman] },
  { unit: AnsarWarrior, cost: 60, attack: 4, defence: 2, movement: 3, advance: Chivalry, resources: [Horse, Iron], upgradesTo: Rider, civilization: Arabian, replaces: [Knight] },
  { unit: NumidianMercenary, cost: 30, attack: 2, defence: 3, movement: 1, advance: BronzeWorking, upgradesTo: Pikeman, civilization: Carthaginian, replaces: [Pikeman, Spearman], abilities: ['draftable'] },
  { unit: Hwacha, cost: 40, attack: 0, defence: 0, movement: 1, advance: Metallurgy, resources: [Saltpeter], upgradesTo: Artillery, civilization: Korean, replaces: [Cannon], bombard: { strength: 8, range: 1, rate: 1 }, abilities: ['wheeled', 'lethalToLand', 'lethalToSea'] },
  { unit: EnkiduWarrior, cost: 10, attack: 1, defence: 2, movement: 1, upgradesTo: Pikeman, civilization: Sumerian, replaces: [Spearman, Warrior] },
  { unit: ThreeManChariot, cost: 30, attack: 2, defence: 2, movement: 2, advance: TheWheel, resources: [Horse], upgradesTo: Knight, civilization: Hittite, replaces: [Chariot], abilities: ['wheeled'] },
  { unit: Carrack, cost: 40, attack: 2, defence: 2, movement: 4, advance: Astronomy, upgradesTo: Galleon, civilization: Portuguese, replaces: [Caravel], carries: 3 },
  { unit: SwissMercenary, cost: 30, attack: 1, defence: 4, movement: 1, advance: Feudalism, resources: [Iron], upgradesTo: Musketeer, civilization: Dutch, replaces: [Pikeman], abilities: ['draftable'] },
  { unit: ChasquiScout, cost: 20, attack: 1, defence: 1, movement: 2, upgradesTo: Conquistador, civilization: Inca, replaces: [Scout] },
  { unit: JavelinThrower, cost: 30, attack: 2, defence: 2, movement: 1, advance: WarriorCode, upgradesTo: Berserk, civilization: Mayan, replaces: [Archer], abilities: ['enslaves'] },
  { unit: Dromon, cost: 30, attack: 2, defence: 1, movement: 3, advance: MapMaking, upgradesTo: Caravel, civilization: Byzantine, replaces: [Galley], bombard: { strength: 2, range: 1, rate: 2 }, carries: 2, abilities: ['lethalToSea', 'sinksInSea', 'sinksInOcean'] },
  { unit: Crusader, cost: 70, attack: 5, defence: 3, movement: 1, madeByWonder: true },
  { unit: AncientCavalry, cost: 40, attack: 3, defence: 2, movement: 2, extraHitPoints: 1, madeByWonder: true },
];

const byUnit = new Map<Function, UnitEntry>(
  unitTable.map((entry) => [entry.unit, entry])
);

/** What the rules say of `unit`, or `null` for one from another set. */
export const unitEntry = (unit: Unit | typeof Unit): UnitEntry | null =>
  byUnit.get(typeof unit === 'function' ? unit : unit.constructor) ?? null;

export default unitTable;
