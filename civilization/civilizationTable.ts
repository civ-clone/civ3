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
} from './Civilizations';
import {
  AbrahamLincoln,
  AlexanderTheGreat,
  Brennus,
  CatherineTheGreat,
  Cleopatra,
  ElizabethI,
  GenghisKhan,
  Gilgamesh,
  Hammurabi,
  HannibalBarca,
  HarunAlRashid,
  HenryTheNavigator,
  Hiawatha,
  IsabellaI,
  JoanOfArc,
  JuliusCaesar,
  MahatmaGandhi,
  MaoZedong,
  MoctezumaII,
  MursiliI,
  OsmanI,
  OttoVonBismarck,
  Pachacuti,
  RagnarLodbrok,
  Shaka,
  SmokeJaguar,
  TaejoWangGeon,
  Theodora,
  TokugawaIeyasu,
  WilliamOfOrange,
  XerxesI,
} from './Leaders';
import {
  Alphabet,
  BronzeWorking,
  CeremonialBurial,
  Masonry,
  Pottery,
  TheWheel,
  WarriorCode,
} from '../science/Advances';
import {
  Communism as CommunismGovernment,
  Democracy as DemocracyGovernment,
  Despotism as DespotismGovernment,
  Fascism as FascismGovernment,
  Feudalism as FeudalismGovernment,
  Monarchy as MonarchyGovernment,
  Republic as RepublicGovernment,
} from '../government/Governments';
import Advance from '@civ-clone/core-science/Advance';
import Civilization from '@civ-clone/core-civilization/Civilization';
import Government from '@civ-clone/core-government/Government';
import Leader from '@civ-clone/core-civilization/Leader';

/** What a civilization is good at: each has two. */
export type CivilizationTrait =
  | 'agricultural'
  | 'commercial'
  | 'expansionist'
  | 'industrious'
  | 'militaristic'
  | 'religious'
  | 'scientific'
  | 'seafaring';

export type CultureGroup =
  | 'american'
  | 'asian'
  | 'european'
  | 'mediterranean'
  | 'middle-eastern';

/** What the rules need to know of a civilization. */
export interface CivilizationProfile {
  civilization: typeof Civilization;
  traits: [CivilizationTrait, CivilizationTrait];
  /** The advances it starts with. */
  advances: (typeof Advance)[];
  /** The government its computer player likes to see others have, and share, and the one it can't abide in them. */
  favours: typeof Government;
  shuns: typeof Government;
  /** How ready its computer player is to fight, from -2 to 2: as its leader is, where this doesn't say. */
  aggression?: number;
  /** Those of its own culture group think a little better of it. */
  cultureGroup: CultureGroup;
}

/** A civilization as the rules list it. */
export interface CivilizationEntry extends CivilizationProfile {
  leader: typeof Leader;
  aggression: number;
}

/** Every civilization, in the order the game lists them. */
export const civilizationTable: CivilizationEntry[] = [
  {
    civilization: Roman,
    leader: JuliusCaesar,
    traits: ['militaristic', 'commercial'],
    advances: [WarriorCode, Alphabet],
    favours: RepublicGovernment,
    shuns: CommunismGovernment,
    aggression: 1,
    cultureGroup: 'mediterranean',
  },
  {
    civilization: Egyptian,
    leader: Cleopatra,
    traits: ['religious', 'industrious'],
    advances: [CeremonialBurial, Masonry],
    favours: DespotismGovernment,
    shuns: RepublicGovernment,
    aggression: 0,
    cultureGroup: 'mediterranean',
  },
  {
    civilization: Greek,
    leader: AlexanderTheGreat,
    traits: ['commercial', 'scientific'],
    advances: [Alphabet, BronzeWorking],
    favours: DemocracyGovernment,
    shuns: DespotismGovernment,
    aggression: 0,
    cultureGroup: 'mediterranean',
  },
  {
    civilization: Babylonian,
    leader: Hammurabi,
    traits: ['scientific', 'religious'],
    advances: [BronzeWorking, CeremonialBurial],
    favours: MonarchyGovernment,
    shuns: DespotismGovernment,
    aggression: 0,
    cultureGroup: 'middle-eastern',
  },
  {
    civilization: German,
    leader: OttoVonBismarck,
    traits: ['militaristic', 'scientific'],
    advances: [WarriorCode, BronzeWorking],
    favours: RepublicGovernment,
    shuns: CommunismGovernment,
    aggression: 2,
    cultureGroup: 'european',
  },
  {
    civilization: Russian,
    leader: CatherineTheGreat,
    traits: ['expansionist', 'scientific'],
    advances: [Pottery, BronzeWorking],
    favours: CommunismGovernment,
    shuns: DemocracyGovernment,
    aggression: 1,
    cultureGroup: 'european',
  },
  {
    civilization: Chinese,
    leader: MaoZedong,
    traits: ['militaristic', 'industrious'],
    advances: [WarriorCode, Masonry],
    favours: CommunismGovernment,
    shuns: FeudalismGovernment,
    aggression: -1,
    cultureGroup: 'asian',
  },
  {
    civilization: American,
    leader: AbrahamLincoln,
    traits: ['expansionist', 'industrious'],
    advances: [Pottery, Masonry],
    favours: DemocracyGovernment,
    shuns: CommunismGovernment,
    aggression: 0,
    cultureGroup: 'american',
  },
  {
    civilization: Japanese,
    leader: TokugawaIeyasu,
    traits: ['militaristic', 'religious'],
    advances: [TheWheel, CeremonialBurial],
    favours: FeudalismGovernment,
    shuns: RepublicGovernment,
    aggression: 1,
    cultureGroup: 'asian',
  },
  {
    civilization: French,
    leader: JoanOfArc,
    traits: ['commercial', 'industrious'],
    advances: [Alphabet, Masonry],
    favours: RepublicGovernment,
    shuns: FascismGovernment,
    aggression: -2,
    cultureGroup: 'european',
  },
  {
    civilization: Indian,
    leader: MahatmaGandhi,
    traits: ['commercial', 'religious'],
    advances: [Alphabet, CeremonialBurial],
    favours: DemocracyGovernment,
    shuns: DespotismGovernment,
    aggression: -2,
    cultureGroup: 'asian',
  },
  {
    civilization: Persian,
    leader: XerxesI,
    traits: ['scientific', 'industrious'],
    advances: [BronzeWorking, Masonry],
    favours: MonarchyGovernment,
    shuns: RepublicGovernment,
    aggression: 1,
    cultureGroup: 'middle-eastern',
  },
  {
    civilization: Aztec,
    leader: MoctezumaII,
    traits: ['militaristic', 'agricultural'],
    advances: [WarriorCode, Pottery],
    favours: DespotismGovernment,
    shuns: MonarchyGovernment,
    aggression: 1,
    cultureGroup: 'american',
  },
  {
    civilization: Zulu,
    leader: Shaka,
    traits: ['militaristic', 'expansionist'],
    advances: [WarriorCode, Pottery],
    favours: DespotismGovernment,
    shuns: RepublicGovernment,
    aggression: 2,
    cultureGroup: 'middle-eastern',
  },
  {
    civilization: Iroquois,
    leader: Hiawatha,
    traits: ['commercial', 'agricultural'],
    advances: [Pottery, Alphabet],
    favours: CommunismGovernment,
    shuns: MonarchyGovernment,
    aggression: -1,
    cultureGroup: 'american',
  },
  {
    civilization: English,
    leader: ElizabethI,
    traits: ['commercial', 'seafaring'],
    advances: [Alphabet, Pottery],
    favours: DemocracyGovernment,
    shuns: FascismGovernment,
    aggression: 0,
    cultureGroup: 'european',
  },
  {
    civilization: Mongol,
    leader: GenghisKhan,
    traits: ['militaristic', 'expansionist'],
    advances: [WarriorCode, Pottery],
    favours: DespotismGovernment,
    shuns: DemocracyGovernment,
    aggression: 2,
    cultureGroup: 'asian',
  },
  {
    civilization: Spanish,
    leader: IsabellaI,
    traits: ['religious', 'seafaring'],
    advances: [Alphabet, CeremonialBurial],
    favours: MonarchyGovernment,
    shuns: DespotismGovernment,
    aggression: 0,
    cultureGroup: 'european',
  },
  {
    civilization: Viking,
    leader: RagnarLodbrok,
    traits: ['militaristic', 'seafaring'],
    advances: [WarriorCode, Alphabet],
    favours: MonarchyGovernment,
    shuns: RepublicGovernment,
    aggression: 1,
    cultureGroup: 'european',
  },
  {
    civilization: Ottoman,
    leader: OsmanI,
    traits: ['scientific', 'industrious'],
    advances: [BronzeWorking, Masonry],
    favours: RepublicGovernment,
    shuns: DespotismGovernment,
    aggression: 0,
    cultureGroup: 'middle-eastern',
  },
  {
    civilization: Celtic,
    leader: Brennus,
    traits: ['religious', 'agricultural'],
    advances: [Pottery, CeremonialBurial],
    favours: DespotismGovernment,
    shuns: FeudalismGovernment,
    aggression: 1,
    cultureGroup: 'european',
  },
  {
    civilization: Arabian,
    leader: HarunAlRashid,
    traits: ['expansionist', 'religious'],
    advances: [Pottery, CeremonialBurial],
    favours: RepublicGovernment,
    shuns: DespotismGovernment,
    aggression: 1,
    cultureGroup: 'middle-eastern',
  },
  {
    civilization: Carthaginian,
    leader: HannibalBarca,
    traits: ['industrious', 'seafaring'],
    advances: [Alphabet, Masonry],
    favours: RepublicGovernment,
    shuns: CommunismGovernment,
    aggression: -1,
    cultureGroup: 'mediterranean',
  },
  {
    civilization: Korean,
    leader: TaejoWangGeon,
    traits: ['commercial', 'scientific'],
    advances: [BronzeWorking, Alphabet],
    favours: MonarchyGovernment,
    shuns: RepublicGovernment,
    aggression: -1,
    cultureGroup: 'asian',
  },
  {
    civilization: Sumerian,
    leader: Gilgamesh,
    traits: ['scientific', 'agricultural'],
    advances: [Pottery, BronzeWorking],
    favours: MonarchyGovernment,
    shuns: RepublicGovernment,
    aggression: -1,
    cultureGroup: 'middle-eastern',
  },
  {
    civilization: Hittite,
    leader: MursiliI,
    traits: ['commercial', 'expansionist'],
    advances: [Pottery, Alphabet],
    favours: FascismGovernment,
    shuns: RepublicGovernment,
    aggression: 1,
    cultureGroup: 'middle-eastern',
  },
  {
    civilization: Dutch,
    leader: WilliamOfOrange,
    traits: ['agricultural', 'seafaring'],
    advances: [Pottery, Alphabet],
    favours: MonarchyGovernment,
    shuns: DespotismGovernment,
    aggression: 0,
    cultureGroup: 'european',
  },
  {
    civilization: Portuguese,
    leader: HenryTheNavigator,
    traits: ['expansionist', 'seafaring'],
    advances: [Alphabet, Pottery],
    favours: DemocracyGovernment,
    shuns: FascismGovernment,
    aggression: 0,
    cultureGroup: 'european',
  },
  {
    civilization: Byzantine,
    leader: Theodora,
    traits: ['scientific', 'seafaring'],
    advances: [BronzeWorking, Alphabet],
    favours: RepublicGovernment,
    shuns: FeudalismGovernment,
    aggression: 0,
    cultureGroup: 'mediterranean',
  },
  {
    civilization: Inca,
    leader: Pachacuti,
    traits: ['expansionist', 'agricultural'],
    advances: [Pottery, Masonry],
    favours: CommunismGovernment,
    shuns: RepublicGovernment,
    aggression: 0,
    cultureGroup: 'american',
  },
  {
    civilization: Mayan,
    leader: SmokeJaguar,
    traits: ['industrious', 'agricultural'],
    advances: [Masonry, Pottery],
    favours: FeudalismGovernment,
    shuns: DemocracyGovernment,
    aggression: 0,
    cultureGroup: 'american',
  },
];

const byCivilization = new Map<typeof Civilization, CivilizationProfile>(
  civilizationTable.map((entry) => [entry.civilization, entry])
);

/**
 * Tells the rules what they need to know of an add-on's civilizations, which it registers with a game itself. The rules'
 *  own stay as they are.
 */
export const addCivilizations = (profiles: CivilizationProfile[]): void =>
  profiles
    .filter(({ civilization }) => !byCivilization.has(civilization))
    .forEach((profile) => byCivilization.set(profile.civilization, profile));

/** What the rules say of `civilization`, or `null` for one they've not been told of. */
export const civilizationEntry = (
  civilization: typeof Civilization
): CivilizationProfile | null => byCivilization.get(civilization) ?? null;

export default civilizationTable;
