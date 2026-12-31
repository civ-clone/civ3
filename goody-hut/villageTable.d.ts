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
export declare const VILLAGE_GOLD = 25;
/** How many barbarians come out of one. */
export declare const VILLAGE_BARBARIANS = 3;
/** How far round it a village's map shows. */
export declare const MAP_RADIUS = 5;
/** What villages hold at each level, from Chieftain to Sid. */
export declare const villageTable: Chances[];
/** How likely something an add-on puts in villages is: as likely as Civilization III's own are, one with another. */
export declare const chanceOfAnother: (own: Chances) => number;
/**
 * What villages hold for a player at `level`. An Expansionist civilization finds what the level below does, and never
 *  barbarians.
 */
export declare const chancesAt: (
  level: number,
  expansionist: boolean
) => Chances;
