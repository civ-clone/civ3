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

export const missionTable: readonly MissionEntry[] = [
  { name: 'embassy', by: ['diplomat'], cost: 20 },
  { name: 'investigate', by: ['diplomat', 'spy'], cost: 10, inCity: true },
  {
    name: 'steal-technology',
    by: ['diplomat', 'spy'],
    cost: 10,
    risky: true,
  },
  // The rules file has the rest done by spies, but for planting one, which is a diplomat's work as there is none yet.
  { name: 'plant-spy', by: ['diplomat'], cost: 60 },
  { name: 'steal-map', by: ['spy'], cost: 1, risky: true },
  { name: 'steal-plans', by: ['spy'], cost: 10, risky: true },
  { name: 'propaganda', by: ['spy'], cost: 100, inCity: true },
  { name: 'sabotage', by: ['spy'], cost: 10, inCity: true, risky: true },
  { name: 'expose-spy', by: ['spy'], cost: 80, risky: true },
];

export const missionEntry = (name: unknown): MissionEntry | null =>
  missionTable.find((entry) => entry.name === name) ?? null;

export const cautions: readonly Caution[] = [
  'immediately',
  'carefully',
  'safely',
];

/**
 * How many times the price each comes to. Players' study says to "multiply by 50% for carefully", which is read as half as
 *  much again: the manual has more money buy better odds.
 */
export const cautionPrice: Record<Caution, number> = {
  immediately: 1,
  carefully: 1.5,
  safely: 2,
};

/** The chances of not being caught, in percent, from the same study: a diplomat's, a spy's and a veteran spy's. */
const chances: Record<
  'diplomat' | 'spy' | 'veteran',
  Record<Caution, number>
> = {
  diplomat: { immediately: 40, carefully: 55, safely: 65 },
  spy: { immediately: 60, carefully: 75, safely: 85 },
  veteran: { immediately: 70, carefully: 85, safely: 95 },
};

export const chanceOfGettingAway = (
  agent: Agent,
  isVeteran: boolean,
  caution: Caution
): number => chances[agent === 'spy' && isVeteran ? 'veteran' : agent][caution];

/** The chance, in percent, that an agent nobody catches does what it came for. */
export const CHANCE_IF_UNSEEN = 80;

/** The chance, in percent, that a spy is planted; and that a host who caught one stops looking for more in a turn. */
export const CHANCE_TO_PLANT = 50;
export const CHANCE_WATCH_ENDS = 100 / 3;
