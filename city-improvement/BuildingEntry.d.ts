import Advance from '@civ-clone/core-science/Advance';
import CityImprovement from '@civ-clone/core-city-improvement/CityImprovement';
import { CivilizationTrait } from '../civilization/civilizationTable';
import Government from '@civ-clone/core-government/Government';
import TerrainFeature from '@civ-clone/core-terrain-feature/TerrainFeature';
import Unit from '@civ-clone/core-unit/Unit';
/**
 * A building, Great Wonder or small Wonder as the rules list it. The rules in `Rules` and in the areas each effect
 *  belongs to play these, whichever of the three an entry is.
 */
export interface BuildingEntry {
    building: typeof CityImprovement;
    /** Its cost in shields, and what it costs a turn to keep, in gold. */
    cost: number;
    upkeep?: number;
    /** The culture it makes a turn: twice that once it is 1000 years old. */
    culture?: number;
    /** The advance its player needs, and the one that ends what it does once its player has it. */
    advance?: typeof Advance;
    obsoleteWith?: typeof Advance;
    /** The government its player needs. */
    government?: typeof Government;
    /** The buildings needed first: one of them in the same city, or more of them across its player's cities. */
    needs?: [building: typeof CityImprovement, count: number][];
    /** The resources its city must be joined to, or, with `resourcesInRadius`, have within the tiles it can work. */
    resources?: (typeof TerrainFeature)[];
    resourcesInRadius?: boolean;
    /** Where its city must be: on the coast, by a river, or by either. */
    site?: 'coast' | 'river' | 'water';
    /** Whether its player needs an army that has won a battle, or how many armies it needs. */
    needsVictoriousArmy?: boolean;
    armiesNeeded?: number;
    /** The civilizations' traits it suits: it costs those (all but the Commercial) half, and counts to a golden age. */
    traits?: CivilizationTrait[];
    /** Unhappy citizens it makes content in its city, and in each of its player's others (or those on its continent). */
    content?: number;
    contentElsewhere?: number;
    continentOnly?: boolean;
    /** The building whose content citizens it doubles, in all its player's cities. */
    doubles?: typeof CityImprovement;
    /** Whether each luxury beyond the second makes more citizens happy. */
    luxuryTrade?: boolean;
    /** What it adds to its city's taxes, research and shields, in percent of what they were. */
    taxPercent?: number;
    researchPercent?: number;
    shieldPercent?: number;
    /** One more of this on each water tile its city works. */
    waterYield?: 'food' | 'shields' | 'commerce';
    /** One more commerce on each tile its city works that makes any. */
    commerceOnCommerce?: boolean;
    /** A city makes no more than one of these work. */
    powerPlant?: boolean;
    /** Whether it can melt down while its city is in disorder. */
    meltsDown?: boolean;
    /** The pollution it makes, and which kind it cuts to 1. */
    pollution?: number;
    cleans?: 'buildings' | 'population';
    /** How much food is kept as its city grows, in percent of the box. */
    growthStore?: number;
    /** The size its city may now grow past. */
    growsPast?: number;
    growsByTwo?: boolean;
    /** The units its city makes veterans, and heals in a turn. */
    veterans?: 'land' | 'sea' | 'air';
    /** What it joins its city to others by. */
    trade?: 'sea' | 'air';
    /** Whether corruption is measured from its city as well, and whether it lessens its city's. */
    centre?: boolean;
    lessCorruption?: boolean;
    resistsPropaganda?: boolean;
    /** The war weariness it takes away: a percentage of its city's citizens, or a citizen in every city. */
    warWearinessPercent?: number;
    warWearinessEverywhere?: number;
    /** What it adds to the defence of units in its city, in percent: only in a town, or only against ships. */
    defencePercent?: number;
    townOnly?: boolean;
    againstShips?: boolean;
    /** Its strength against bombardment from land, against ships and against aircraft. */
    bombardDefence?: number;
    navalDefence?: number;
    airDefence?: number;
    /** Whether its player needs half as many cities as the world's size makes the best number to have. */
    needsManyCities?: boolean;
    /** The building it gives every city of its player's on its continent. */
    grants?: typeof CityImprovement;
    /** Whether it draws visitors, who bring gold as it ages. */
    tourism?: boolean;
    shipMoves?: number;
    safeAtSea?: boolean;
    sharedAdvances?: number;
    freeAdvances?: number;
    doubleAgainstBarbarians?: boolean;
    halvesUpgrades?: boolean;
    /** Whether it pays the upkeep of its player's trade buildings: those that suit the Commercial. */
    paysTradeUpkeep?: boolean;
    /** The unit it makes for nothing, and how many turns apart. */
    makes?: [unit: typeof Unit, turns: number];
    diplomaticVictory?: boolean;
    nuclearWeapons?: boolean;
    spaceship?: boolean;
    spies?: boolean;
    moreLeaders?: boolean;
    makesArmies?: boolean;
    largerArmies?: boolean;
    healsInEnemyLand?: boolean;
    missileDefencePercent?: number;
    /** What its player's treasury earns a turn, in percent. */
    treasuryPercent?: number;
}
export default BuildingEntry;
