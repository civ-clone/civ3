// What each level changes: the numbers of the rules file's difficulty levels (`DIFF`), in their order.

export type Level = {
  /** Citizens of each city born content. */
  bornContent: number;
  /** What computer players pay for builds, growth and research, in tenths: a person always pays 10. */
  computerCost: number;
  /** Extra units the computer players start with. */
  startingDefenders: number;
  startingAttackers: number;
  startingSettlers: number;
  startingWorkers: number;
  /** Units the computer players keep free of charge beyond their government's, and more for each city. */
  freeUnits: number;
  freeUnitsPerCity: number;
  /** A person's extra strength against barbarians, in percent. */
  barbarianBonus: number;
  /** How many of the world size's optimal number of cities a player may have, in percent. */
  optimalCities: number;
  /** The longest a computer player is in Anarchy, in turns: 0 for no limit. */
  longestAnarchy: number;
  /** How readily computer players trade with each other, in percent. */
  computerTrade: number;
};

const level = (
  bornContent: number,
  computerCost: number,
  startingDefenders: number,
  startingAttackers: number,
  startingSettlers: number,
  startingWorkers: number,
  freeUnits: number,
  freeUnitsPerCity: number,
  barbarianBonus: number,
  optimalCities: number,
  longestAnarchy: number,
  computerTrade: number
): Level => ({
  bornContent,
  computerCost,
  startingDefenders,
  startingAttackers,
  startingSettlers,
  startingWorkers,
  freeUnits,
  freeUnitsPerCity,
  barbarianBonus,
  optimalCities,
  longestAnarchy,
  computerTrade,
});

export const levels: Level[] = [
  level(4, 20, 0, 0, 0, 0, 0, 0, 800, 100, 0, 110),
  level(3, 12, 0, 0, 0, 0, 0, 0, 400, 95, 0, 120),
  level(2, 10, 0, 0, 0, 0, 0, 0, 200, 90, 0, 130),
  level(2, 9, 2, 1, 0, 0, 4, 1, 100, 85, 4, 140),
  level(1, 8, 4, 2, 0, 1, 8, 2, 50, 80, 3, 150),
  level(1, 7, 6, 3, 1, 2, 12, 3, 25, 70, 2, 160),
  level(1, 6, 8, 4, 1, 2, 16, 4, 0, 60, 2, 170),
  level(1, 4, 12, 6, 2, 4, 24, 8, 0, 50, 1, 200),
];

export default levels;
