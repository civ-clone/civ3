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
export declare const levels: Level[];
export default levels;
