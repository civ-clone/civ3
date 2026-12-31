/** What a village can hold. */
export type Village =
  | 'abandoned'
  | 'advance'
  | 'barbarians'
  | 'city'
  | 'gold'
  | 'map'
  | 'settlers'
  | 'warrior';

/** How likely each is, in percent. */
export type Chances = Partial<Record<Village, number>>;

/** How much gold a village gives. */
export const VILLAGE_GOLD = 25;

/** How many barbarians come out of one. */
export const VILLAGE_BARBARIANS = 3;

/** How far round it a village's map shows. */
export const MAP_RADIUS = 5;

const chances = (
  city: number,
  advance: number,
  gold: number,
  settlers: number,
  map: number,
  warrior: number,
  barbarians: number
): Chances => ({ city, advance, gold, settlers, map, warrior, barbarians });

/** What villages hold at each level, from Chieftain to Sid. */
export const villageTable: Chances[] = [
  chances(5, 35, 15, 15, 10, 10, 10),
  chances(10, 25, 10, 10, 10, 10, 25),
  chances(5, 20, 10, 10, 10, 10, 35),
  chances(5, 15, 10, 10, 10, 10, 40),
  chances(5, 10, 5, 5, 5, 5, 65),
  chances(0, 5, 5, 5, 5, 5, 75),
  chances(0, 0, 5, 0, 5, 5, 85),
  chances(0, 0, 0, 0, 5, 5, 90),
];

const forExplorers: Chances = {
  ...chances(10, 35, 15, 15, 10, 10, 0),
  abandoned: 5,
};

/** How likely something an add-on puts in villages is: as likely as Civilization III's own are, one with another. */
export const chanceOfAnother = (own: Chances): number => {
  const all = Object.values(own);

  return all.reduce((total, chance) => total + chance, 0) / all.length;
};

/**
 * What villages hold for a player at `level`. An Expansionist civilization finds what the level below does, and never
 *  barbarians.
 */
export const chancesAt = (level: number, expansionist: boolean): Chances => {
  const last = villageTable.length - 1;

  if (!expansionist) {
    return villageTable[Math.min(level, last)];
  }

  return level < 2
    ? forExplorers
    : { ...villageTable[Math.min(level - 1, last)], barbarians: 0 };
};
