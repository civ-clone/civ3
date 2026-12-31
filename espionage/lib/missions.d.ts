/** What an agent can be asked to do. */
export type MissionName =
  | 'embassy'
  | 'investigate'
  | 'steal-technology'
  | 'steal-map'
  | 'plant-spy'
  | 'steal-plans'
  | 'propaganda'
  | 'sabotage'
  | 'expose-spy';
/** How careful an agent is told to be: the more careful, the dearer. */
export type Caution = 'immediately' | 'carefully' | 'safely';
/** Who carries it out: a diplomat needs an embassy that is open, a spy one that was planted. */
export type Agent = 'diplomat' | 'spy';
/** A mission as the rules list it. */
export interface MissionEntry {
  name: MissionName;
  by: readonly Agent[];
  /** What it costs, for itself or for each of what it is counted by (`lib/price`). */
  cost: number;
  /** Whether it is done in a city that is picked: in the capital otherwise. */
  inCity?: boolean;
  /** Whether it can go wrong by more or less, as the player chooses. */
  risky?: boolean;
}
export declare const missionTable: readonly MissionEntry[];
export declare const missionEntry: (name: unknown) => MissionEntry | null;
export declare const cautions: readonly Caution[];
/**
 * How many times the price each comes to. Players' study says to "multiply by 50% for carefully", which is read as half as
 *  much again: the manual has more money buy better odds.
 */
export declare const cautionPrice: Record<Caution, number>;
export declare const chanceOfGettingAway: (
  agent: Agent,
  isVeteran: boolean,
  caution: Caution
) => number;
/** The chance, in percent, that an agent nobody catches does what it came for. */
export declare const CHANCE_IF_UNSEEN = 80;
/** The chance, in percent, that a spy is planted; and that a host who caught one stops looking for more in a turn. */
export declare const CHANCE_TO_PLANT = 50;
export declare const CHANCE_WATCH_ENDS: number;
